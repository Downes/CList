# Create per-user Windows shortcuts to this source checkout (no installation).
# Use -WhatIf to preview. The source checkout and Python must remain in place.
[CmdletBinding(SupportsShouldProcess)]
param(
    [string]$Python,
    [string]$DesktopDirectory = [Environment]::GetFolderPath('DesktopDirectory'),
    [string]$ProgramsDirectory = [Environment]::GetFolderPath('Programs')
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (-not $IsWindows) { throw 'This shortcut creator is for Windows.' }
if (-not $Python) {
    $Python = python -c 'import sys; print(sys.executable)'
    if ($LASTEXITCODE -ne 0) { throw 'Could not locate Python.' }
}
$Python = (Resolve-Path -LiteralPath $Python).Path
$launcher = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot 'launcher.py')).Path
$icon = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot 'assets/icons/CList.ico')).Path
$arguments = '"' + $launcher + '"'

# Resolve the real user folders, including redirected/OneDrive desktops.
$paths = @($DesktopDirectory, $ProgramsDirectory) | ForEach-Object {
    if (-not $_ -or -not (Test-Path -LiteralPath $_ -PathType Container)) {
        throw 'The user Desktop or Start Menu Programs folder could not be found.'
    }
    Join-Path (Resolve-Path -LiteralPath $_).Path 'CList (source).lnk'
} | Select-Object -Unique

$shell = New-Object -ComObject WScript.Shell
foreach ($path in $paths) {
    if (Test-Path -LiteralPath $path) {
        $existing = $shell.CreateShortcut($path)
        if ($existing.TargetPath -ne $Python -or $existing.Arguments -ne $arguments) {
            throw "An unrelated shortcut already exists: $path. Rename it before continuing."
        }
    }
}
foreach ($path in $paths) {
    if ($PSCmdlet.ShouldProcess($path, 'Create or refresh CList source shortcut')) {
        $shortcut = $shell.CreateShortcut($path)
        $shortcut.TargetPath = $Python
        $shortcut.Arguments = $arguments
        $shortcut.WorkingDirectory = $PSScriptRoot
        $shortcut.IconLocation = "$icon,0"
        $shortcut.Description = 'Launch CList from its local source checkout'
        $shortcut.Save()
        Write-Host "Shortcut: $path"
    }
}
