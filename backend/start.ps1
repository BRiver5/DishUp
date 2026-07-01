$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$venvUvicorn = Join-Path $Root ".venv\Scripts\uvicorn.exe"

if (-not (Test-Path $venvUvicorn)) {
    Write-Host "Virtual env not found. Run .\setup.ps1 first." -ForegroundColor Red
    exit 1
}

if (-not (Test-Path (Join-Path $Root ".env"))) {
    Copy-Item (Join-Path $Root ".env.example") (Join-Path $Root ".env")
    Write-Host "Created .env from .env.example - edit BASE_URL for your LAN IP if needed." -ForegroundColor Yellow
}

Set-Location $Root
Write-Host "Starting DishUp API on http://0.0.0.0:8000" -ForegroundColor Cyan
Write-Host "Docs: http://localhost:8000/docs" -ForegroundColor DarkGray
& $venvUvicorn app.main:app --reload --host 0.0.0.0 --port 8000 @args
