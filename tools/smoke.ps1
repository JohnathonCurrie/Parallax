param([string]$Executable='.\dist\Parallax.exe')
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$dir=Join-Path $PWD ('tests\output-'+[guid]::NewGuid().ToString('N'))
foreach ($pass in 1,2) {
    $process=Start-Process -FilePath $Executable -ArgumentList @('--test',('"{0}"' -f $dir)) -WindowStyle Hidden -PassThru
    if (!$process.WaitForExit(60000)) {
        $process.Kill()
        throw "Test window did not close on pass $pass. Check for a startup error."
    }
    $result = Get-Content (Join-Path $dir 'result.txt') -Raw
    $result
    if ($process.ExitCode -ne 0 -or !$result.StartsWith('PASS') -or $result.Contains('FAIL')) {throw "Parallax smoke test failed on pass $pass"}
    if ($pass -eq 2 -and !$result.Contains('restart restored')) {throw 'Restart check was skipped'}
}
Write-Output "Captures and isolated library in $dir"
