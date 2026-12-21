# Install/uninstall actual release installers only on the disposable Actions runner.
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true' -or $env:RUNNER_OS -ne 'Windows') {
    throw 'This installer smoke test must run on a disposable Windows GitHub Actions runner.'
}
$root = Split-Path $PSScriptRoot -Parent
$shell = New-Object -ComObject WScript.Shell
$desktop = [Environment]::GetFolderPath('DesktopDirectory')
$programs = [Environment]::GetFolderPath('Programs')
foreach ($variant in @(
    @{Name='CList'; Title='CList'},
    @{Name='CList-LocalRSS'; Title='CList + LocalRSS'}
)) {
    $name = $variant.Name
    $title = $variant.Title
    $directory = Join-Path $env:RUNNER_TEMP "$name-install-test-$([guid]::NewGuid())"
    $installer = Join-Path $root "dist/$name-Setup.exe"
    $target = Join-Path $directory "$name.exe"
    $links = @((Join-Path $desktop "$title.lnk"), (Join-Path $programs "$title.lnk"))
    if ($links | Where-Object { Test-Path -LiteralPath $_ }) { throw 'Unexpected pre-existing test shortcut.' }
    $result = Start-Process -FilePath $installer -ArgumentList @('/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART','/SP-','/TASKS=desktopicon',"/DIR=`"$directory`"") -WindowStyle Hidden -Wait -PassThru
    if ($result.ExitCode -ne 0) { throw "$name install failed: $($result.ExitCode)" }
    try {
        if (-not (Test-Path -LiteralPath $target)) { throw "Installed executable missing: $target" }
        if ((Get-FileHash $target).Hash -ne (Get-FileHash (Join-Path $root "dist/$name.exe")).Hash) {
            throw 'Installed executable differs from the portable build.'
        }
        foreach ($path in $links) {
            if (-not (Test-Path -LiteralPath $path)) { throw "Missing installed shortcut: $path" }
            $link = $shell.CreateShortcut($path)
            if ($link.TargetPath -ne $target -or $link.WorkingDirectory -ne $directory) {
                throw "Incorrect shortcut target: $path"
            }
        }
    } finally {
        $uninstaller = Join-Path $directory 'unins000.exe'
        if (-not (Test-Path -LiteralPath $uninstaller)) { throw 'Uninstaller missing.' }
        $result = Start-Process -FilePath $uninstaller -ArgumentList '/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART' -WindowStyle Hidden -Wait -PassThru
        if ($result.ExitCode -ne 0) { throw "Uninstall failed: $($result.ExitCode)" }
    }
    if ((Test-Path -LiteralPath $target) -or ($links | Where-Object { Test-Path -LiteralPath $_ })) {
        throw 'Uninstall left the executable or shortcuts behind.'
    }
    Write-Host "PASS: $name installer, Desktop and Start Menu shortcuts, uninstall."
}
