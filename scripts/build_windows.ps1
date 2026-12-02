param(
    [string]$OutputDirectory = (Join-Path $PSScriptRoot '..\dist\Peach'),
    [switch]$Standalone,
    # 在独立目录包之上再编一个 Inno Setup 安装包，放在输出目录的上一层。
    [switch]$Installer,
    [string]$CloudflaredPath = '',
    [string]$FFmpegPath = '',
    [string]$UntruncPath = '',
    # 发行构建：两项 Sentry DSN 必须齐全且合法，否则不产出安装包。
    [switch]$RequireReporting
)

$ErrorActionPreference = 'Stop'
if ($Installer) { $Standalone = $true }
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Python = Join-Path $ProjectRoot '.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $Python)) {
    $BuildCommonGit = (& git -C $ProjectRoot rev-parse --path-format=absolute --git-common-dir).Trim()
    $Python = Join-Path (Split-Path -Parent $BuildCommonGit) '.venv\Scripts\python.exe'
}
$OutputPath = if ([System.IO.Path]::IsPathRooted($OutputDirectory)) {
    [System.IO.Path]::GetFullPath($OutputDirectory)
} else {
    [System.IO.Path]::GetFullPath((Join-Path $ProjectRoot $OutputDirectory))
}

if (-not (Test-Path -LiteralPath $Python -PathType Leaf)) {
    throw "Project Python not found: $Python"
}

& $Python -m PyInstaller --version *> $null
if ($LASTEXITCODE -ne 0) {
    throw 'PyInstaller is not installed in the project venv. Install it with: uv sync --locked --extra build'
}

if (-not (Test-Path -LiteralPath (Join-Path $ProjectRoot 'resources\peach.ico') -PathType Leaf)) {
    throw 'Brand assets are missing. Run scripts/generate_brand_assets.py first.'
}

& $Python -X utf8 (Join-Path $ProjectRoot 'scripts/seed_pack.py') validate --pack (Join-Path $ProjectRoot 'resources\seed\entities.json')
if ($LASTEXITCODE -ne 0) { throw 'Public entity seed validation failed.' }

# Frontend bundles ship inside `--add-data web;web` and the runtime has no Node, so they
# must be rebuilt here: web/dist is committed to Git, but packaging reads the working tree,
# and a stale bundle would be shipped without any signal. See ADR-0022.
$FrontendPath = Join-Path $ProjectRoot 'frontend'
$Npm = Get-Command npm -ErrorAction SilentlyContinue
if (-not $Npm) {
    throw 'npm not found. Frontend bundles must be rebuilt before packaging; install Node 24+.'
}
& $Python -X utf8 (Join-Path $ProjectRoot 'scripts/npm_ci.py') --prefix $FrontendPath
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed in frontend/.' }
& $Npm.Source --prefix $FrontendPath run build
if ($LASTEXITCODE -ne 0) { throw 'Frontend bundle build failed (frontend/).' }
foreach ($FrontendAsset in @('peach-app.js', 'peach-app.css', 'peach-pages.js', 'peach-pages.css')) {
    if (-not (Test-Path -LiteralPath (Join-Path $ProjectRoot "web\dist\$FrontendAsset") -PathType Leaf)) {
        throw "web/dist/$FrontendAsset is missing after the frontend build."
    }
}

$BuildPath = Join-Path $ProjectRoot 'build\windows'
$WorkPath = Join-Path $BuildPath 'app'
New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
New-Item -ItemType Directory -Path $BuildPath -Force | Out-Null

# 构建身份随包一起走：冻结的托盘读它才知道自己停在哪个提交上，检出的 HEAD 只代表源码。
$BuildInfoPath = Join-Path $BuildPath 'build-info.json'
# git 不可用、或者这份源码根本不是检出（解压出来的 tarball）时 commit 留空，构建照常。
$BuildCommit = $null
try {
    $BuildCommitText = & git -C $ProjectRoot rev-parse HEAD 2>$null
    if ($BuildCommitText) { $BuildCommit = "$BuildCommitText".Trim() }
} catch {
    $BuildCommit = $null
}
$global:LASTEXITCODE = 0
$BuildVersionMatch = Select-String -LiteralPath (Join-Path $ProjectRoot 'src\peach\__init__.py') `
    -Pattern '__version__\s*=\s*"([^"]+)"'
if (-not $BuildVersionMatch) { throw 'src/peach/__init__.py does not declare __version__.' }
$BuildInfo = [ordered]@{
    commit = $BuildCommit
    version = $BuildVersionMatch.Matches[0].Groups[1].Value
    built_at = (Get-Date).ToString('o')
}
Set-Content -LiteralPath $BuildInfoPath -Value (ConvertTo-Json $BuildInfo) -Encoding utf8
$SentryConfigPath = Join-Path $BuildPath 'sentry.json'
$ReportingArguments = @('--output', $SentryConfigPath)
if ($RequireReporting) { $ReportingArguments += '--require' }
& $Python -X utf8 (Join-Path $PSScriptRoot 'write_reporting_config.py') @ReportingArguments
if ($LASTEXITCODE -ne 0) { throw 'Sentry reporting config is missing or invalid.' }

$BuildMode = @('--onefile')
$BuildDestination = $OutputPath
# 独立包用 onedir：托盘会自启动子服务进程，onefile 下每起一个进程都要把整包重新解到临时目录。
if ($Standalone) {
    $BuildMode = @('--onedir', '--add-data', "$(Join-Path $PSScriptRoot 'standalone.txt');.")
    $BuildDestination = Split-Path -Parent $OutputPath
}
$CloudflaredSource = $null
$CloudflaredManifest = $null
$CloudflaredHash = $null
if ($Standalone) {
    if (-not $FFmpegPath) { $FFmpegPath = $env:PEACH_FFMPEG_BUILD }
    if (-not $FFmpegPath) { $FFmpegPath = Join-Path $ProjectRoot 'build\ffmpeg-windows\ffmpeg' }
    & $Python -X utf8 (Join-Path $PSScriptRoot 'media_tool_bundle.py') --source $FFmpegPath --validate-only
    if ($LASTEXITCODE -ne 0) {
        throw 'Standalone build requires verified FFmpeg tools and corresponding source. Run scripts/build_ffmpeg_windows.sh first or pass -FFmpegPath.'
    }
    if (-not $UntruncPath) { $UntruncPath = $env:PEACH_UNTRUNC_BUILD }
    if (-not $UntruncPath) { $UntruncPath = Join-Path $ProjectRoot 'build\untrunc-windows\untrunc' }
    & $Python -X utf8 (Join-Path $PSScriptRoot 'media_tool_bundle.py') --tool untrunc --source $UntruncPath --validate-only
    if ($LASTEXITCODE -ne 0) {
        throw 'Standalone build requires verified untrunc and corresponding source. Run scripts/build_untrunc_windows.sh first or pass -UntruncPath.'
    }
    # 人脸模型在 PyInstaller 之前取齐并校验，网络不通时尽早失败；缓存在 build\face-models。
    $FaceModelsStage = Join-Path $BuildPath 'face-models'
    if (Test-Path -LiteralPath $FaceModelsStage) { Remove-Item -LiteralPath $FaceModelsStage -Recurse -Force }
    & $Python -X utf8 (Join-Path $PSScriptRoot 'fetch_face_models.py') --destination $FaceModelsStage
    if ($LASTEXITCODE -ne 0) {
        throw 'Standalone build requires verified face models. Check access to media.githubusercontent.com or fill build\face-models.'
    }
    $CloudflaredCandidates = @()
    if ($CloudflaredPath) { $CloudflaredCandidates += $CloudflaredPath }
    if ($env:PEACH_CLOUDFLARED_BUILD) { $CloudflaredCandidates += $env:PEACH_CLOUDFLARED_BUILD }
    $CloudflaredCandidates += (Join-Path $ProjectRoot 'vendor\cloudflared\cloudflared.exe')
    foreach ($Candidate in $CloudflaredCandidates) {
        if ($Candidate -and (Test-Path -LiteralPath $Candidate -PathType Leaf)) {
            $CloudflaredSource = (Resolve-Path -LiteralPath $Candidate).Path
            break
        }
    }
    if (-not $CloudflaredSource) {
        throw 'Standalone build requires cloudflared.exe. Run scripts/fetch_cloudflared.ps1 or pass -CloudflaredPath.'
    }
    $CloudflaredManifest = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'cloudflared-windows.json') -Raw -Encoding utf8 | ConvertFrom-Json
    $CloudflaredHash = (Get-FileHash -LiteralPath $CloudflaredSource -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($CloudflaredHash -ne $CloudflaredManifest.sha256.ToLowerInvariant()) {
        throw "cloudflared SHA-256 mismatch: expected $($CloudflaredManifest.sha256), got $CloudflaredHash"
    }
}
$ResourceArguments = @()
& (Join-Path $PSScriptRoot 'build_windows_webview.ps1')
$WebViewRuntime = Join-Path $ProjectRoot 'build/windows-webview'
$ResourceArguments += @('--add-data', "${WebViewRuntime};tools/peach-webview")
$AmaneRuntime = Join-Path $BuildPath 'amane-runtime'
& $Python -X utf8 (Join-Path $PSScriptRoot 'build_amane_runtime.py') --destination $AmaneRuntime `
    --work (Join-Path $BuildPath 'amane-build')
if ($LASTEXITCODE -ne 0) { throw 'amane runtime build or offline self-check failed.' }
$ResourceArguments += @('--add-data', "${AmaneRuntime};tools/amane-runtime")
$ResourceEntries = & $Python -X utf8 (Join-Path $ProjectRoot 'src/peach/bundle_resources.py') --root $ProjectRoot
if ($LASTEXITCODE -ne 0) { throw 'Runtime resource manifest is incomplete.' }
foreach ($ResourceEntry in $ResourceEntries) {
    $ResourceArguments += @('--add-data', $ResourceEntry)
}
& $Python -m PyInstaller --noconfirm --clean @BuildMode @ResourceArguments --windowed --name Peach `
    --distpath $BuildDestination --workpath $WorkPath --specpath $BuildPath `
    --paths (Join-Path $ProjectRoot 'src') --python-option 'X utf8' `
    --collect-all curl_cffi --collect-all resvg_py `
    --copy-metadata sentry-sdk `
    --hidden-import uvicorn.logging --hidden-import uvicorn.loops.auto `
    --hidden-import uvicorn.protocols.http.auto --hidden-import uvicorn.protocols.websockets.auto `
    --hidden-import uvicorn.lifespan.on `
    --icon (Join-Path $ProjectRoot 'resources\peach.ico') `
    --add-data "${BuildInfoPath};." `
    --add-data "${SentryConfigPath};." `
    (Join-Path $ProjectRoot 'scripts\build_app_entry.py')
if ($LASTEXITCODE -ne 0) { throw 'Peach build failed.' }
if ($Standalone) {
    # OpenCV processes images and ONNX models. Video reads use the separately shipped FFmpeg tools.
    $OpenCvDirectory = Join-Path $OutputPath '_internal\cv2'
    if (Test-Path -LiteralPath $OpenCvDirectory -PathType Container) {
        Get-ChildItem -LiteralPath $OpenCvDirectory -File -Filter 'opencv_videoio_ffmpeg*_64.dll' |
            ForEach-Object { Remove-Item -LiteralPath $_.FullName -Force }
    }
    # Ship the getting-started guide in both languages: English sits at the default docs path, Chinese under docs/zh-CN.
    Copy-Item -LiteralPath (Join-Path $ProjectRoot 'docs/deploy/INSTALL_WINDOWS.md') -Destination (Join-Path $OutputPath 'Getting Started.md')
    Copy-Item -LiteralPath (Join-Path $ProjectRoot 'docs/zh-CN/deploy/INSTALL_WINDOWS.md') -Destination (Join-Path $OutputPath '开始使用.md')
    Copy-Item -LiteralPath (Join-Path $ProjectRoot 'LICENSE') -Destination (Join-Path $OutputPath 'LICENSE.txt')
    Copy-Item -LiteralPath $CloudflaredSource -Destination (Join-Path $OutputPath 'cloudflared.exe') -Force
    $CloudflaredManifest | Add-Member -NotePropertyName packaged_sha256 -NotePropertyValue $CloudflaredHash -Force
    $CloudflaredManifest | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $OutputPath 'cloudflared-manifest.json') -Encoding utf8
    $PackagedFFmpeg = [IO.Path]::GetFullPath((Join-Path $OutputPath 'tools\ffmpeg'))
    if (-not $PackagedFFmpeg.StartsWith($OutputPath.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase)) {
        throw 'FFmpeg packaging destination must stay inside the application output directory.'
    }
    if (Test-Path -LiteralPath $PackagedFFmpeg) { Remove-Item -LiteralPath $PackagedFFmpeg -Recurse -Force }
    & $Python -X utf8 (Join-Path $PSScriptRoot 'media_tool_bundle.py') --source $FFmpegPath --destination $PackagedFFmpeg
    if ($LASTEXITCODE -ne 0) { throw 'FFmpeg packaging failed.' }
    $PackagedUntrunc = [IO.Path]::GetFullPath((Join-Path $OutputPath 'tools\untrunc'))
    if (-not $PackagedUntrunc.StartsWith($OutputPath.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase)) {
        throw 'untrunc packaging destination must stay inside the application output directory.'
    }
    if (Test-Path -LiteralPath $PackagedUntrunc) { Remove-Item -LiteralPath $PackagedUntrunc -Recurse -Force }
    & $Python -X utf8 (Join-Path $PSScriptRoot 'media_tool_bundle.py') --tool untrunc --source $UntruncPath --destination $PackagedUntrunc
    if ($LASTEXITCODE -ne 0) { throw 'untrunc packaging failed.' }
    $PackagedFaceModels = [IO.Path]::GetFullPath((Join-Path $OutputPath 'tools\face-models'))
    if (-not $PackagedFaceModels.StartsWith($OutputPath.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase)) {
        throw 'Face model packaging destination must stay inside the application output directory.'
    }
    if (Test-Path -LiteralPath $PackagedFaceModels) { Remove-Item -LiteralPath $PackagedFaceModels -Recurse -Force }
    Copy-Item -LiteralPath $FaceModelsStage -Destination $PackagedFaceModels -Recurse
}

# 工作目录只服务这一次构建：`--clean` 已让下一次不复用它，留着只是几十 MB 的中间产物。
if (Test-Path -LiteralPath $WorkPath) {
    Remove-Item -LiteralPath $WorkPath -Recurse -Force
}

$InstallerPath = $null
if ($Installer) {
    $IsccCandidates = @($env:PEACH_ISCC, (Get-Command ISCC.exe -ErrorAction SilentlyContinue).Source,
        (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'),
        (Join-Path $env:LOCALAPPDATA 'Programs\Inno Setup 6\ISCC.exe'))
    $Iscc = $IsccCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1
    if (-not $Iscc) {
        throw 'Inno Setup 6 not found. Install it with: winget install JRSoftware.InnoSetup, or set PEACH_ISCC.'
    }
    $InstallerOutput = Split-Path -Parent $OutputPath
    & $Iscc /Q "/DAppVersion=$($BuildInfo.version)" "/DSourceDir=$OutputPath" "/DOutputDir=$InstallerOutput" `
        (Join-Path $PSScriptRoot 'installer\peach.iss')
    if ($LASTEXITCODE -ne 0) { throw 'Installer build failed.' }
    $InstallerPath = Join-Path $InstallerOutput "Peach-$($BuildInfo.version)-windows-x64-setup.exe"
}

[pscustomobject]@{
    Executable = Join-Path $OutputPath 'Peach.exe'
    Icon = Join-Path $ProjectRoot 'resources\peach.ico'
    Installer = $InstallerPath
}
