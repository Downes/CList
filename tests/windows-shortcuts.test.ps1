# Real .lnk creation in scratch folders only. Never touches the actual Desktop.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$base = Join-Path $root "outputs/shortcuts-test-$([guid]::NewGuid())"
$desktop = Join-Path $base 'Desktop'
$programs = Join-Path $base 'Programs'
New-Item -ItemType Directory -Force -Path $desktop,$programs | Out-Null
$script = Join-Path $root 'create-desktop-shortcuts.ps1'
$python = python -c 'import sys; print(sys.executable)'
$shell = New-Object -ComObject WScript.Shell

function Assert-Shortcut($condition, $message) {
    if (-not $condition) { throw $message }
}

& $script -Python $python -DesktopDirectory $desktop -ProgramsDirectory $programs -WhatIf
Assert-Shortcut (-not (Get-ChildItem $base -Recurse -Filter '*.lnk')) 'WhatIf created a shortcut.'
& $script -Python $python -DesktopDirectory $desktop -ProgramsDirectory $programs
& $script -Python $python -DesktopDirectory $desktop -ProgramsDirectory $programs
foreach ($directory in @($desktop,$programs)) {
    $path = Join-Path $directory 'CList (source).lnk'
    Assert-Shortcut (Test-Path -LiteralPath $path) "Missing shortcut: $path"
    $link = $shell.CreateShortcut($path)
    Assert-Shortcut ($link.TargetPath -eq $python) 'Incorrect Python executable.'
    Assert-Shortcut ($link.Arguments -eq ('"' + (Join-Path $root 'launcher.py') + '"')) 'Incorrect launcher arguments.'
    Assert-Shortcut ($link.WorkingDirectory -eq $root) 'Incorrect working directory.'
    Assert-Shortcut ($link.IconLocation -eq ((Join-Path $root 'assets\icons\CList.ico') + ',0')) 'Incorrect icon.'
}
$path = Join-Path $programs 'CList (source).lnk'
$link = $shell.CreateShortcut($path)
$link.Arguments = '--unrelated'
$link.Save()
$rejected = $false
try { & $script -Python $python -DesktopDirectory $desktop -ProgramsDirectory $programs }
catch { if ($_.Exception.Message -match 'unrelated shortcut') { $rejected = $true } else { throw } }
Assert-Shortcut $rejected 'Unrelated shortcut was not rejected.'
Assert-Shortcut ($shell.CreateShortcut($path).Arguments -eq '--unrelated') 'Unrelated shortcut was overwritten.'
Write-Host 'PASS: source shortcut creation, icon, launch path, dry run, repeat and conflict protection.'
