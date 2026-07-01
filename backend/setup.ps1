$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$venvPython = Join-Path $Root ".venv\Scripts\python.exe"

if (-not (Test-Path $venvPython)) {
    Write-Host "Creating virtual environment..." -ForegroundColor Cyan
    python -m venv (Join-Path $Root ".venv")
}

Write-Host "Installing Python packages..." -ForegroundColor Cyan
& $venvPython -m pip install -r (Join-Path $Root "requirements.txt")

if (-not (Test-Path (Join-Path $Root ".env"))) {
    Copy-Item (Join-Path $Root ".env.example") (Join-Path $Root ".env")
    Write-Host "Created .env - set BASE_URL to your LAN IP for a physical device." -ForegroundColor Yellow
}

Write-Host "Applying database migrations..." -ForegroundColor Cyan
& (Join-Path $Root ".venv\Scripts\alembic.exe") upgrade head

Write-Host "Done. Run .\start.ps1 to launch the API." -ForegroundColor Green
