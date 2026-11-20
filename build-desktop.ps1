param(
    [string] $OutputDirectory = (Join-Path $PSScriptRoot 'dist\MilkyWayExplorer')
)

$ErrorActionPreference = 'Stop'
$desktop = Join-Path $PSScriptRoot 'desktop'
$webViewSdk = Join-Path $desktop 'webview2'
$framework = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319'
$compiler = Join-Path $framework 'csc.exe'
$dlls = @('Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll')
if (-not (Test-Path -LiteralPath $compiler -PathType Leaf)) {
    throw 'The x64 .NET Framework compiler was not found.'
}

$output = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputDirectory)
if (Test-Path -LiteralPath $output) {
    throw "Output already exists. Choose a fresh path with -OutputDirectory: $output"
}
$parent = Split-Path -Parent $output
[void] [IO.Directory]::CreateDirectory($parent)
$stage = Join-Path $parent ('.galaxy-build-' + [Guid]::NewGuid().ToString('N'))
[void] [IO.Directory]::CreateDirectory($stage)
try {
    $program = Join-Path $stage 'MilkyWayExplorer.exe'
    $compilerArgs = @(
        '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001'
        "/out:$program"
        "/win32manifest:$(Join-Path $desktop 'app.manifest')"
        '/reference:System.dll', '/reference:System.Drawing.dll', '/reference:System.Windows.Forms.dll'
        "/reference:$(Join-Path $webViewSdk $dlls[0])"
        "/reference:$(Join-Path $webViewSdk $dlls[1])"
        (Join-Path $desktop 'desktop.cs')
    )
    & $compiler @compilerArgs
    if ($LASTEXITCODE -ne 0) { throw "C# compiler exited with code $LASTEXITCODE." }

    foreach ($dll in $dlls) {
        Copy-Item -LiteralPath (Join-Path $webViewSdk $dll) -Destination $stage
    }
    Copy-Item -LiteralPath (Join-Path $desktop 'app.config') -Destination "$program.config"
    Copy-Item -LiteralPath (Join-Path $desktop 'README.txt') -Destination $stage

    $resources = Join-Path $stage 'resources'
    [void] [IO.Directory]::CreateDirectory($resources)
    $webFiles = @('index.html', 'styles.css', 'galaxy.js', 'galaxy-volume.js', 'stellar-system.js', 'vendor', 'solar')
    foreach ($path in $webFiles) {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $path) -Destination $resources -Recurse
    }
    [IO.Directory]::Move($stage, $output)
    Write-Output (Join-Path $output 'MilkyWayExplorer.exe')
}
finally {
    if (Test-Path -LiteralPath $stage) {
        $resolvedStage = (Resolve-Path -LiteralPath $stage).Path
        $resolvedParent = (Resolve-Path -LiteralPath $parent).Path
        if ((Split-Path -Parent $resolvedStage) -eq $resolvedParent -and
            (Split-Path -Leaf $resolvedStage) -match '^\.galaxy-build-[0-9a-f]{32}$') {
            Remove-Item -LiteralPath $resolvedStage -Recurse -Force
        }
    }
}
