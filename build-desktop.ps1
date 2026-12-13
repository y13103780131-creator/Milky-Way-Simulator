$ErrorActionPreference = 'Stop'
$project = $PSScriptRoot
$programName = '银河系漫游模拟器.exe'
$program = Join-Path $project $programName
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path -LiteralPath $compiler -PathType Leaf)) {
    throw 'The x64 .NET Framework compiler was not found.'
}

$runtimeFiles = @(
    'resources\black-hole.js'
    'resources\spiral-model.js', 'resources\galaxy-volume.js', 'resources\galaxy.js'
    'resources\observations\rainy-field.png', 'resources\observations\rainy-certificate.jpg'
    "$programName.config", 'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll'
    'WebView2Loader.dll', 'resources\index.html', 'resources\solar\index.html'
    'resources\music-info.js', 'resources\music\reina-tanaka.webp'
    'resources\audio\author-recommended.mp3'
    'resources\app.ico', 'resources\galaxy-audio.js', 'resources\solar\assets\user-galaxy-bgm.mp4'
    'resources\galaxy-targets.js', 'resources\atlas-overlay.js', 'resources\galaxy-neighbors.js', 'resources\nebula-view.js'
    'resources\nebula-worker.js', 'resources\target-view.js', 'resources\post-fx.js'
    'resources\solar\assets\author-zhilink.jpg', 'resources\observations\sun-corona.jpg'
    'resources\observations\uy-scuti.jpg', 'resources\textures\sun.jpg'
    'resources\textures\betelgeuse.jpg', 'resources\textures\aldebaran.jpg'
    'resources\textures\proxima-active.png', 'resources\textures\epsilon-eridani.png'
    'resources\textures\uy-scuti.png', 'resources\textures\vy-canis-majoris.png'
    'resources\observations\vy-cma-illustration.jpg', 'resources\observations\north-america-illustration.jpg'
    'resources\observations\w43-illustration.jpg', 'resources\observations\rsgc1-illustration.jpg'
    'resources\observations\eps-eri-illustration.jpg'
    'resources\observations\w3.jpg', 'resources\observations\ngc-7538.jpg'
    'resources\observations\m17.jpg', 'resources\observations\eta-carinae.webp', 'resources\observations\rsgc2.jpg'
)
foreach ($file in $runtimeFiles) {
    if (-not (Test-Path -LiteralPath (Join-Path $project $file) -PathType Leaf)) {
        throw "Missing runtime file: $file"
    }
}

$stage = Join-Path $project ('.galaxy-build-' + [Guid]::NewGuid().ToString('N'))
[void] [IO.Directory]::CreateDirectory($stage)
try {
    $candidate = Join-Path $stage $programName
    $compilerArgs = @(
        '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001'
        "/out:$candidate"
        "/win32manifest:$(Join-Path $project 'app.manifest')"
        "/win32icon:$(Join-Path $project 'resources\app.ico')"
        '/reference:System.dll', '/reference:System.Drawing.dll', '/reference:System.Windows.Forms.dll'
        "/reference:$(Join-Path $project 'Microsoft.Web.WebView2.Core.dll')"
        "/reference:$(Join-Path $project 'Microsoft.Web.WebView2.WinForms.dll')"
        (Join-Path $project 'desktop.cs')
    )
    & $compiler @compilerArgs
    if ($LASTEXITCODE -ne 0) { throw "C# compiler exited with code $LASTEXITCODE." }

    # Keep the existing executable intact until compilation succeeds.
    if ([IO.File]::Exists($program)) {
        [IO.File]::Replace($candidate, $program, [NullString]::Value)
    } else {
        [IO.File]::Move($candidate, $program)
    }
    Write-Output $program
}
finally {
    $resolvedStage = (Resolve-Path -LiteralPath $stage).Path
    if ((Split-Path -Parent $resolvedStage) -eq $project -and
        (Split-Path -Leaf $resolvedStage) -match '^\.galaxy-build-[0-9a-f]{32}$') {
        Remove-Item -LiteralPath $resolvedStage -Recurse -Force
    }
}
