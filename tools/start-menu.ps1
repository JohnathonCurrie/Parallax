param([string]$Executable=(Join-Path $PSScriptRoot '..\dist\Parallax.exe'))
$ErrorActionPreference='Stop'
$target=(Resolve-Path -LiteralPath $Executable).Path
if([IO.Path]::GetFileName($target) -ne 'Parallax.exe'){throw 'Choose the Parallax executable.'}
$programs=[Environment]::GetFolderPath('Programs')
$link=Join-Path $programs 'Parallax.lnk'
$shell=New-Object -ComObject WScript.Shell
$shortcut=$shell.CreateShortcut($link)
if ((Test-Path -LiteralPath $link) -and [IO.Path]::GetFileName($shortcut.TargetPath) -ne 'Parallax.exe') {
    throw 'The Parallax shortcut belongs to another program.'
}
$shortcut.TargetPath=$target
$shortcut.Arguments=''
$shortcut.WorkingDirectory=Split-Path -Parent $target
$shortcut.IconLocation="$target,0"
$shortcut.Description='Parallax visual sketchbook'
$shortcut.Save()
$check=$shell.CreateShortcut($link)
if($check.TargetPath -ne $target){throw 'Windows shortcut verification failed.'}
Write-Output "$link -> $target"
