$ErrorActionPreference = "Stop"
$Root = Split-Path $PSScriptRoot -Parent
$ToolsDir = Join-Path $Root ".tools"

$nodeDir = Get-ChildItem -Path $ToolsDir -Directory -Filter "node-v*-win-x64" -ErrorAction SilentlyContinue |
    Sort-Object Name -Descending |
    Select-Object -First 1

if (-not $nodeDir) {
    Write-Host "Node.js not found in $ToolsDir" -ForegroundColor Red
    Write-Host "Portable Node is linked from MoveMinder under .tools/, or install Node 20+ from https://nodejs.org" -ForegroundColor Yellow
    exit 1
}

$env:PATH = "$($nodeDir.FullName);$env:PATH"
Set-Location $PSScriptRoot

Write-Host "Using Node $($nodeDir.Name)" -ForegroundColor DarkGray
& npx expo start @args
