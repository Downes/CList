# Compile the plain and LocalRSS installers from the existing portable EXEs.
[CmdletBinding()]
param([string]$Compiler)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (-not $Compiler) {
    $command = Get-Command ISCC.exe -ErrorAction SilentlyContinue
    if ($command) { $Compiler = $command.Source }
    else { $Compiler = Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe' }
}
if (-not (Test-Path -LiteralPath $Compiler -PathType Leaf)) {
    throw 'Inno Setup compiler not found. Install Inno Setup 6 or provide -Compiler.'
}
$version = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'VERSION') -Raw).Trim()
if ($version -notmatch '^\d+(\.\d+)*$') { throw 'Unexpected VERSION format.' }
$definition = Join-Path $PSScriptRoot 'deploy/windows/CList.iss'
foreach ($name in @('CList', 'CList-LocalRSS')) {
    $binary = Join-Path $PSScriptRoot "dist/$name.exe"
    if (-not (Test-Path -LiteralPath $binary -PathType Leaf)) { throw "Missing portable binary: $binary" }
}
foreach ($name in @('CList', 'CList-LocalRSS')) {
    $variant = @()
    if ($name -eq 'CList-LocalRSS') { $variant = @('/DLocalRSS=1') }
    & $Compiler "/DAppVersion=$version" @variant $definition
    if ($LASTEXITCODE -ne 0) { throw "Installer compilation failed: $name" }
    if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot "dist/$name-Setup.exe"))) {
        throw "Installer missing: $name"
    }
}
