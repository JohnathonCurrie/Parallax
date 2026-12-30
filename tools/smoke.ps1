$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$dir=Join-Path $PWD ('tests\output-'+[guid]::NewGuid().ToString('N'))
foreach ($pass in 1,2) {
    & '.\dist\Inkwell.exe' --test $dir | Out-Null
    $result = Get-Content (Join-Path $dir 'result.txt') -Raw
    $result
    if (!$result.StartsWith('PASS') -or $result.Contains('FAIL')) {throw "Inkwell smoke test failed on pass $pass"}
    if ($pass -eq 2 -and !$result.Contains('restart restored')) {throw 'Restart check was skipped'}
}
Write-Output "Captures and isolated library in $dir"
