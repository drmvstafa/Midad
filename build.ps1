# Build Hardened, R8-Obfuscated, AES-256-GCM Asset-Encrypted Midad Release APK
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$tc = @(
    $env:MIDAD_TOOLCHAIN,
    (Join-Path $root '_toolchain'),
    'D:\mods\Android_App_Projects\_toolchain',
    'D:\mods\_toolchain'
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $tc) { throw "Android toolchain not found. Set MIDAD_TOOLCHAIN env var." }
$jdk  = Get-ChildItem $tc -Directory -Filter 'jdk-17*' | Select-Object -First 1
$java = Join-Path $jdk.FullName 'bin\java.exe'
$javac= Join-Path $jdk.FullName 'bin\javac.exe'
$bt   = Join-Path $tc 'android-14'
$ajar = Join-Path $tc 'android-34\android.jar'
$apksigner = Join-Path $bt 'lib\apksigner.jar'
$env:JAVA_HOME = $jdk.FullName
$env:PATH = (Join-Path $jdk.FullName 'bin') + ';' + $env:PATH

$ksCfgPath = Join-Path $root 'keystore\keystore.json'
if (-not (Test-Path $ksCfgPath)) { throw "Missing private release keystore config: $ksCfgPath" }
$ksCfg = Get-Content $ksCfgPath -Raw | ConvertFrom-Json
$ksPath = Join-Path $root ("keystore\" + $ksCfg.keystore)
if (-not (Test-Path $ksPath)) { throw "Missing private release keystore: $ksPath" }

$b = Join-Path $root 'build'
Remove-Item $b -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force "$b\tools", "$b\assets_stage\www", "$b\assets_apk", "$b\gen\com\kotob\pro", "$b\obj", "$b\dex", "$b\out" | Out-Null

Write-Host '==> protect web assets (minify + hex-encode + strip comments)' -ForegroundColor Cyan
node "$root\tools\protect_web.mjs" "$root\assets\www" "$b\assets_stage\www"
if ($LASTEXITCODE -ne 0) { throw 'protect_web failed' }
Get-ChildItem "$b\assets_stage\www" -Filter *.js | ForEach-Object {
    node --check $_.FullName
    if ($LASTEXITCODE -ne 0) { throw "Syntax check failed on protected JS: $($_.Name)" }
}

Write-Host '==> seal web vault (AES-256-GCM bound to release cert)' -ForegroundColor Cyan
& $javac -encoding UTF-8 --release 11 -d "$b\tools" "$root\tools\SealVaultTool.java"
if ($LASTEXITCODE -ne 0) { throw 'SealVaultTool compile failed' }
& $java -cp "$b\tools" SealVaultTool $ksPath $ksCfg.storePass $ksCfg.alias "$b\assets_stage" "$b\assets_apk\k_res.bin" "$b\gen\com\kotob\pro\VaultConfig.java"
if ($LASTEXITCODE -ne 0) { throw 'SealVaultTool seal failed' }

Write-Host '==> javac (no debug symbols)' -ForegroundColor Cyan
$srcs = @(Get-ChildItem "$root\src" -Recurse -Filter *.java | ForEach-Object { $_.FullName })
$srcs += (Join-Path $b 'gen\com\kotob\pro\VaultConfig.java')
& $javac -nowarn -g:none -encoding UTF-8 --release 8 -classpath $ajar -d "$b\obj" @srcs
if ($LASTEXITCODE -ne 0) { throw 'javac failed' }

Write-Host '==> r8 shrink + repackage + obfuscate' -ForegroundColor Cyan
$classes = Get-ChildItem "$b\obj" -Recurse -Filter *.class | ForEach-Object { $_.FullName }
& $java -cp "$bt\lib\d8.jar" com.android.tools.r8.R8 --release --min-api 24 --lib $ajar --pg-conf "$root\proguard-rules.pro" --pg-map-output "$b\mapping.txt" --output "$b\dex" @classes
if ($LASTEXITCODE -ne 0) { throw 'r8 failed' }

Write-Host '==> aapt2 (sealed vault only, zero plaintext www)' -ForegroundColor Cyan
& "$bt\aapt2.exe" compile --dir "$root\res" -o "$b\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 compile failed' }
$ver = (Select-String -Path "$root\AndroidManifest.xml" -Pattern 'versionName="([^"]+)"').Matches[0].Groups[1].Value
& "$bt\aapt2.exe" link -o "$b\base.apk" -I $ajar --manifest "$root\AndroidManifest.xml" -A "$b\assets_apk" "$b\res.zip" --min-sdk-version 24 --target-sdk-version 34
if ($LASTEXITCODE -ne 0) { throw 'aapt2 link failed' }

Write-Host '==> add dex' -ForegroundColor Cyan
python "$root\tools\pack.py" "$b\base.apk" "$b\dex\classes.dex" "$b\unaligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'pack failed' }

Write-Host '==> zipalign + release v1/v2/v3 apksigner' -ForegroundColor Cyan
& "$bt\zipalign.exe" -p -f 4 "$b\unaligned.apk" "$b\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'zipalign failed' }
$signedOut = Join-Path $b 'out\Midad_signed.apk'
& $java -jar $apksigner sign `
    --ks $ksPath `
    --ks-key-alias $ksCfg.alias `
    --ks-pass ("pass:" + $ksCfg.storePass) `
    --key-pass ("pass:" + $ksCfg.keyPass) `
    --v1-signing-enabled true `
    --v2-signing-enabled true `
    --v3-signing-enabled true `
    --out $signedOut `
    "$b\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'apksigner failed' }

& $java -jar $apksigner verify "$signedOut"
if ($LASTEXITCODE -ne 0) { throw 'apksigner verify failed' }

$apksDir = if ($env:MIDAD_OUT_DIR) { $env:MIDAD_OUT_DIR } elseif (Test-Path 'D:\mods\Android_APKs') { 'D:\mods\Android_APKs' } else { Join-Path $root 'dist' }
New-Item -ItemType Directory -Force $apksDir | Out-Null
$final = Join-Path $apksDir 'Midad.apk'
Copy-Item $signedOut $final -Force
Write-Host "==> OK (SEALED & OBFUSCATED): $final ($([math]::Round((Get-Item $final).Length/1KB)) KB)" -ForegroundColor Green
