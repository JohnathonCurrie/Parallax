using Microsoft.Data.Sqlite;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;

namespace Parallax;

// All writes and board changes run in order on the host's work queue.
// Each edit replaces only its affected objects, in one durable transaction.
sealed class Library : IDisposable
{
    readonly SqliteConnection db;
    public Library(string path)
    {
        db = new(new SqliteConnectionStringBuilder { DataSource = path, Pooling = false }.ToString());
        db.Open();
        Run("""
            PRAGMA journal_mode=WAL;
            PRAGMA synchronous=FULL;
            CREATE TABLE IF NOT EXISTS boards(id TEXT PRIMARY KEY, meta TEXT, edited INTEGER);
            CREATE TABLE IF NOT EXISTS items(board TEXT, id TEXT, data BLOB, PRIMARY KEY(board,id)) WITHOUT ROWID;
            CREATE TABLE IF NOT EXISTS images(id TEXT PRIMARY KEY, mime TEXT, data BLOB);
            CREATE TABLE IF NOT EXISTS image_refs(board TEXT, item TEXT, image TEXT, PRIMARY KEY(board,item)) WITHOUT ROWID;
            CREATE TABLE IF NOT EXISTS prefs(key TEXT PRIMARY KEY,value TEXT);
            """);
        // A removed image can still be brought back with Undo during the session.
        // Reclaim its space on the next launch, after undo history has expired.
        using var check=Command("SELECT COUNT(*) FROM prefs WHERE key='tracksImages'");
        if((long)check.ExecuteScalar()!>0)
            Run("DELETE FROM images WHERE id NOT IN (SELECT image FROM image_refs)");
        else {
            using var read=Command("SELECT board,id,data FROM items");
            using var r=read.ExecuteReader();
            while(r.Read()){
                var obj=JsonNode.Parse(Unpack(r.GetStream(2)))!;
                if(obj["key"]!=null)Run("INSERT OR REPLACE INTO image_refs VALUES(@p0,@p1,@p2)",r.GetString(0),r.GetString(1),obj["key"]!.ToString());
            }
            Run("INSERT INTO prefs VALUES('tracksImages','1')");
        }
    }
    SqliteCommand Command(string sql, params object[] args)
    {
        var c = db.CreateCommand();
        c.Transaction = transaction;
        c.CommandText = sql;
        for (int i=0;i<args.Length;i++) c.Parameters.AddWithValue("@p"+i,args[i]);
        return c;
    }
    SqliteTransaction? transaction;
    void Run(string sql,params object[] args) { using var c=Command(sql,args); c.ExecuteNonQuery(); }
    static byte[] Pack(string s)
    {
        using var m=new MemoryStream();
        using(var b=new BrotliStream(m,CompressionLevel.Fastest,true)) b.Write(Encoding.UTF8.GetBytes(s));
        return m.ToArray();
    }
    static string Unpack(Stream s)
    {
        using var r=new StreamReader(new BrotliStream(s,CompressionMode.Decompress));
        return r.ReadToEnd();
    }
    public void Save(JsonNode data)
    {
        var id=data["meta"]!["id"]!.ToString();
        using var t=db.BeginTransaction();
        transaction=t;
        try {
            Run("INSERT OR REPLACE INTO boards VALUES(@p0,@p1,@p2)",id,data["meta"]!.ToJsonString(),DateTime.UtcNow.Ticks);
            foreach(var n in data["items"]!.AsArray()) {
                var key=n!["id"]!.ToString();
                if(n["key"]!=null)Run("INSERT OR REPLACE INTO image_refs VALUES(@p0,@p1,@p2)",id,key,n["key"]!.ToString());
                if(n["deleted"]!=null) {
                    Run("DELETE FROM items WHERE board=@p0 AND id=@p1",id,key);
                    Run("DELETE FROM image_refs WHERE board=@p0 AND item=@p1",id,key);
                }
                else Run("INSERT OR REPLACE INTO items VALUES(@p0,@p1,@p2)",id,key,Pack(n.ToJsonString()));
            }
            Run("INSERT OR REPLACE INTO prefs VALUES('settings',@p0)",data["settings"]!.ToJsonString());
            t.Commit();
        } finally {transaction=null;}
    }
    public object Open(string id)
    {
        var boards=new List<JsonNode?>();
        using(var cmd=Command("SELECT meta FROM boards ORDER BY edited DESC"))
        using(var reader=cmd.ExecuteReader())
            while(reader.Read()) boards.Add(JsonNode.Parse(reader.GetString(0)));
        if(id=="") id=boards.FirstOrDefault()?["id"]?.ToString()??"";
        var items=new List<string>();
        using(var cmd=Command("SELECT data FROM items WHERE board=@p0",id))
        using(var reader=cmd.ExecuteReader())
            while(reader.Read()) items.Add(Unpack(reader.GetStream(0)));
        using var settings=Command("SELECT value FROM prefs WHERE key='settings'");
        return new {boards,id,items,settings=JsonNode.Parse(settings.ExecuteScalar() as string??"{}")};
    }
    public string PutImage(string url)
    {
        var parts=url.Split(',',2);
        var mime=parts[0].Split(';')[0][5..];
        if(mime is not ("image/png" or "image/jpeg" or "image/webp" or "image/gif" or "image/bmp" or "image/avif"))
            throw new InvalidDataException("Choose a PNG, JPEG, WebP, GIF, BMP or AVIF image.");
        var bytes=Convert.FromBase64String(parts[1]);
        var key=Convert.ToHexString(SHA256.HashData(bytes));
        Run("INSERT OR IGNORE INTO images VALUES(@p0,@p1,@p2)",key,mime,bytes);
        return key;
    }
    public (string,Stream)? Image(string id)
    {
        using var cmd=Command("SELECT mime,data FROM images WHERE id=@p0",id);
        using var r=cmd.ExecuteReader();
        if(!r.Read())return null;
        return (r.GetString(0),new MemoryStream((byte[])r[1],false));
    }
    public void Backup(string path)
    {
        using var copy=new SqliteConnection(new SqliteConnectionStringBuilder{DataSource=path,Pooling=false}.ToString());
        copy.Open();
        db.BackupDatabase(copy);
    }
    public void Dispose()=>db.Dispose();
}
