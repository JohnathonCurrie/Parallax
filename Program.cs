using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace Parallax;

static class Program
{
    internal static string Root="";
    static string DataFolder()
    {
        var local=Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        // Keep an existing library together with its SQLite journal and preferences.
        var previous=Path.Combine(local,"Inkwell");
        return File.Exists(Path.Combine(previous,"Library.sqlite")) ? previous : Path.Combine(local,"Parallax");
    }
    internal static bool Test;
    [STAThread]
    static void Main(string[] args)
    {
        Test=args.Length==2 && args[0]=="--test";
        if(Test)Application.SetUnhandledExceptionMode(UnhandledExceptionMode.ThrowException);
        ApplicationConfiguration.Initialize();
        Root=Test?Path.GetFullPath(args[1]):DataFolder();
        Directory.CreateDirectory(Root);
        // Share the single-instance lock with earlier builds using the same library.
        using var mutex=new Mutex(true,Test?"ParallaxTest"+Environment.ProcessId:@"Local\InkwellDesktop",out bool first);
        if(!first){MessageBox.Show("Parallax is already open. Find it on the taskbar.","Parallax");return;}
        try {
            using var library=new Library(Path.Combine(Root,"Library.sqlite"));
            Application.Run(new Studio(library));
        } catch(Exception ex){Error(ex);}
    }
    internal static void Error(Exception ex)
    {
        if(Test){
            Environment.ExitCode=1;
            File.WriteAllText(Path.Combine(Root,"result.txt"),"FAIL "+ex);
        }
        else MessageBox.Show(ex.Message,"Parallax");
    }
}

sealed class Studio:Form
{
    const string Origin="https://parallax.invalid/";
    readonly WebView2 view=new(){Dock=DockStyle.Fill,DefaultBackgroundColor=Color.FromArgb(24,34,38)};
    readonly Library library;
    readonly SemaphoreSlim queue=new(1,1);
    bool ready,canClose;
    string LayoutFile=>Path.Combine(Program.Root,"window.json");
    [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr hwnd);
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd,int attribute,ref int value,int size);
    protected override CreateParams CreateParams {
        get {var cp=base.CreateParams;cp.Style &= ~0x00C00000;return cp;}
    }
    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        if(OperatingSystem.IsWindowsVersionAtLeast(10,0,22000)){
            int none=unchecked((int)0xFFFFFFFE);
            DwmSetWindowAttribute(Handle,34,ref none,4);
        }
    }
    int Strip=>WindowState==FormWindowState.Maximized?0:LogicalToDeviceUnits(5);
    protected override void OnResize(EventArgs e)
    {
        base.OnResize(e);
        if(WindowState!=FormWindowState.Minimized)Padding=new Padding(0,Strip,0,0);
    }
    protected override void WndProc(ref Message m)
    {
        if(m.Msg==0x83 && m.WParam!=0){
            int top=Marshal.ReadInt32(m.LParam,4);
            base.WndProc(ref m);
            if(!IsZoomed(m.HWnd))Marshal.WriteInt32(m.LParam,4,top);
            return;
        }
        base.WndProc(ref m);
        if(m.Msg==0x84 && m.Result==1 && Strip>0){
            var p=PointToClient(new Point(unchecked((int)m.LParam)));
            if(p.Y<Strip)m.Result=p.X<Strip?13:p.X>=ClientSize.Width-Strip?14:12;
        }
    }
    public Studio(Library lib)
    {
        library=lib;
        Text="Parallax";
        Icon=Icon.ExtractAssociatedIcon(Environment.ProcessPath!);
        StartPosition=FormStartPosition.CenterScreen;
        var area=Screen.FromPoint(Cursor.Position).WorkingArea;
        ClientSize=new Size(Math.Min(area.Width-48,1340),Math.Min(area.Height-65,860));
        MinimumSize=new Size(680,510);
        BackColor=Color.FromArgb(24,34,38);
        if(!Program.Test && File.Exists(LayoutFile)){
            try{
                var p=JsonSerializer.Deserialize<int[]>(File.ReadAllText(LayoutFile))!;
                var bounds=new Rectangle(p[0],p[1],p[2],p[3]);
                if(Screen.AllScreens.Any(s=>s.WorkingArea.Contains(new Rectangle(bounds.Left,bounds.Top,200,70)))){
                    StartPosition=FormStartPosition.Manual; Bounds=bounds;
                    if(p[4]==1)WindowState=FormWindowState.Maximized;
                }
            }catch{/* Ignore obsolete window preferences. */}
        }
        Controls.Add(view);
        Shown+=async (_,_)=>{try{await Start();}catch(Exception ex){Program.Error(ex);Close();}};
        FormClosing+=(_,e)=>{
            if(ready&&!canClose){e.Cancel=true;Send(new {action="closing"});return;}
            if(!Program.Test){
                var b=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
                try{File.WriteAllText(LayoutFile,JsonSerializer.Serialize(new[]{b.X,b.Y,b.Width,b.Height,IsZoomed(Handle)?1:0}));}catch(IOException){}
            }
        };
    }
    void Send(object o){if(!IsDisposed)view.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(o));}
    void State()=>Send(new{action="window",maximized=WindowState==FormWindowState.Maximized});
    async Task<T> Work<T>(Func<T> job)
    {
        await queue.WaitAsync();
        try{return await Task.Run(job);}finally{queue.Release();}
    }
    async Task Start()
    {
        var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.Root,"Browser"));
        await view.EnsureCoreWebView2Async(env);
        var core=view.CoreWebView2;
        core.Settings.AreDefaultContextMenusEnabled=false;
        core.Settings.AreDevToolsEnabled=false;
        core.Settings.IsStatusBarEnabled=false;
        core.Settings.IsZoomControlEnabled=false;
        core.Settings.AreBrowserAcceleratorKeysEnabled=false;
        core.Settings.IsNonClientRegionSupportEnabled=true;
        core.Settings.IsPinchZoomEnabled=false;
        core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
        core.WebResourceRequested+=async (_,e)=>{
            Stream? data=null;
            string path=new Uri(e.Request.Uri).AbsolutePath.TrimStart('/');
            if(path=="")path="index.html";
            string type=path.EndsWith(".svg")?"image/svg+xml":path.EndsWith(".css")?"text/css":path.EndsWith(".js")?"text/javascript":"text/html";
            bool local=e.Request.Uri.StartsWith(Origin,StringComparison.Ordinal);
            bool image=local && path.StartsWith("asset/",StringComparison.Ordinal);
            // Only database reads cross an await. Dispose completes that deferral once.
            using var deferral=image ? e.GetDeferral() : null;
            if(image){
                var result=await Work(()=>library.Image(path[6..]));
                if(result!=null)(type,data)=result.Value;
            }else if(local)data=typeof(Program).Assembly.GetManifestResourceStream("Parallax.web."+path);
            e.Response=env.CreateWebResourceResponse(data,data==null?404:200,data==null?"Not found":"OK",
                "Content-Type: "+type+"\r\nCache-Control: no-store\r\nContent-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:");
        };
        core.NavigationStarting+=(_,e)=>{if(e.Uri!=Origin)e.Cancel=true;};
        core.NewWindowRequested+=(_,e)=>e.Handled=true;
        core.WebMessageReceived+=async (_,e)=>{
            if(e.Source!=Origin)return;
            string? id=null;
            try{
                var msg=JsonNode.Parse(e.WebMessageAsJson)!;
                id=msg["id"]!.ToString();
                var value=await HandleRequest(msg["op"]!.ToString(),msg["data"]);
                Send(new{id,value});
            }catch(Exception ex){Send(new{id,error=ex.Message});}
        };
        Resize+=(_,_)=>{if(ready)State();};
        core.ProcessFailed+=(_,e)=>{if(e.ProcessFailedKind is CoreWebView2ProcessFailedKind.RenderProcessExited or CoreWebView2ProcessFailedKind.BrowserProcessExited)ready=false;};
        core.Navigate(Origin);
    }
    async Task<object?> HandleRequest(string op,JsonNode? d)
    {
        switch(op){
            case "ready":ready=true;State();return new{test=Program.Test,version=typeof(Studio).Assembly.GetName().Version!.ToString(3)};
            case "theme":
                BackColor=view.DefaultBackgroundColor=d?.ToString()=="light"?Color.White:Color.FromArgb(24,34,38);
                break;
            case "notices":
                using(var reader=new StreamReader(typeof(Program).Assembly.GetManifestResourceStream("Parallax.web.notices.txt")!))
                    return await reader.ReadToEndAsync();
            case "open":return await Work(()=>library.Open(d?.ToString()??""));
            case "save":return await Work(()=>{library.Save(d!);return true;});
            case "image":return await Work(()=>library.PutImage(d!.ToString()));
            case "min":WindowState=FormWindowState.Minimized;break;
            case "max":WindowState=IsZoomed(Handle)?FormWindowState.Normal:FormWindowState.Maximized;break;
            case "close":canClose=true;BeginInvoke(Close);break;
            case "discard":if(MessageBox.Show(this,"Close and lose unsaved changes?","Parallax",MessageBoxButtons.YesNo,MessageBoxIcon.Warning)==DialogResult.Yes){canClose=true;BeginInvoke(Close);}break;
            case "clipboard":
                var png=Convert.FromBase64String(d!["image"]!.ToString().Split(',')[1]);
                using(var memory=new MemoryStream(png))
                using(var image=new Bitmap(memory)){
                    var obj=new DataObject();
                    obj.SetImage(image);
                    obj.SetData("PNG",new MemoryStream(png));
                    if(Program.Test){
                        if(!obj.ContainsImage()||!obj.GetDataPresent("PNG"))throw new InvalidDataException("Clipboard image missing");
                        File.WriteAllBytes(Path.Combine(Program.Root,"chat.png"),png);
                    } else Clipboard.SetDataObject(obj,true,5,80);
                }
                return true;
            case "text":Clipboard.SetText(d!.ToString());return true;
            case "export":
            case "backup":
                using(var dialog=new SaveFileDialog{Filter=op=="export"?"PNG image|*.png":"Parallax library|*.sqlite",FileName=op=="export"?"Parallax.png":"Parallax backup.sqlite"}){
                    if(dialog.ShowDialog(this)!=DialogResult.OK)return false;
                    var path=dialog.FileName;
                    if(op=="export")await File.WriteAllBytesAsync(path,Convert.FromBase64String(d!.ToString().Split(',')[1]));
                    else {
                        if(string.Equals(path,Path.Combine(Program.Root,"Library.sqlite"),StringComparison.OrdinalIgnoreCase))throw new IOException("Choose a separate backup location.");
                        await Work(()=>{library.Backup(path);return true;});
                    }
                    return true;
                }
            case "capture" when Program.Test:
                using(var file=File.Create(Path.Combine(Program.Root,Path.GetFileName(d!.ToString())+".png")))
                    await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
                break;
            case "narrow" when Program.Test:ClientSize=new Size(720,550);break;
            case "backupTest" when Program.Test:
                return await Work(()=>{
                    var path=Path.Combine(Program.Root,"Backup.sqlite");
                    library.Backup(path);
                    using var restored=new Library(path);
                    return restored.Open(d!.ToString());
                });
            case "result" when Program.Test:
                File.WriteAllText(Path.Combine(Program.Root,"result.txt"),d!.ToString());
                canClose=true;BeginInvoke(Close);break;
        }
        return null;
    }
}
