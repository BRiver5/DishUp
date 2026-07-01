$ErrorActionPreference = "Stop"
$Root = Split-Path $PSScriptRoot -Parent
$ToolsDir = Join-Path $Root ".tools"

$nodeDir = Get-ChildItem -Path $ToolsDir -Directory -Filter "node-v*-win-x64" -ErrorAction SilentlyContinue |
    Sort-Object Name -Descending |
    Select-Object -First 1

if (-not $nodeDir) {
    Write-Host "Node.js not found in $ToolsDir" -ForegroundColor Red
    exit 1
}

$env:PATH = "$($nodeDir.FullName);$env:PATH"
Set-Location $PSScriptRoot

Write-Host "Using Node $($nodeDir.Name)" -ForegroundColor DarkGray
Write-Host "Installing npm packages..." -ForegroundColor Cyan
npm install --legacy-peer-deps
Write-Host "Aligning Expo SDK packages..." -ForegroundColor Cyan
npx expo install --fix -- --legacy-peer-deps
Write-Host "Done. Run .\start.ps1 to launch Expo." -ForegroundColor Green
