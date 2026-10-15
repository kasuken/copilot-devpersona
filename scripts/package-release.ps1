param(
    [string]$OutputDirectory
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content -LiteralPath (Join-Path $root 'package.json') -Raw | ConvertFrom-Json
$version = $manifest.version
if ($version -notmatch '^\d+\.\d+\.\d+$') {
    throw "Invalid release version: $version"
}
if (-not $OutputDirectory) {
    $OutputDirectory = Join-Path $root 'dist'
}
$OutputDirectory = [IO.Path]::GetFullPath($OutputDirectory)
$name = "copilot-devpersona-v$version.zip"
$archivePath = Join-Path $OutputDirectory $name
$checksumPath = "$archivePath.sha256"
if ((Test-Path -LiteralPath $archivePath) -or (Test-Path -LiteralPath $checksumPath)) {
    throw "Release output already exists. Choose an empty output directory: $OutputDirectory"
}

$files = @(
    'plugin.json'
    '.github\plugin\marketplace.json'
    'README.md'
    'DevPersona.png'
    'LICENSE'
    'CHANGELOG.md'
    'CONTRIBUTING.md'
    "RELEASE-NOTES-v$version.md"
    'docs\acceptance-checklist.md'
)
$files += Get-ChildItem -LiteralPath (Join-Path $root '.github\agents') -Filter '*.agent.md' -File |
    Sort-Object Name |
    ForEach-Object { Join-Path '.github\agents' $_.Name }
foreach ($file in $files) {
    if (-not (Test-Path -LiteralPath (Join-Path $root $file) -PathType Leaf)) {
        throw "Required release file is missing: $file"
    }
}

[IO.Directory]::CreateDirectory($OutputDirectory) | Out-Null
$archive = [IO.Compression.ZipFile]::Open($archivePath, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($file in $files) {
        $entry = $file.Replace('\', '/')
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
            $archive, (Join-Path $root $file), $entry, [IO.Compression.CompressionLevel]::Optimal
        ) | Out-Null
    }
}
catch {
    $archive.Dispose()
    Remove-Item -LiteralPath $archivePath
    throw
}
finally {
    $archive.Dispose()
}
$hash = (Get-FileHash -LiteralPath $archivePath -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText($checksumPath, "$hash  $name`n", [Text.Encoding]::ASCII)
Write-Output $archivePath
Write-Output $checksumPath
