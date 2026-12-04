$ErrorActionPreference = "Stop"

if (-not (Test-Path ".\.venv\Scripts\python.exe")) {
    Write-Host "Creating the Python environment..."
    py -3.12 -m venv .venv
    if ($LASTEXITCODE -ne 0) { throw "Python 3.12 environment creation failed." }
}

Write-Host "Installing backend packages..."
& .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
if ($LASTEXITCODE -ne 0) { throw "Backend package installation failed." }

Write-Host "Installing frontend packages..."
Push-Location frontend
try {
    npm ci
    if ($LASTEXITCODE -ne 0) { throw "Frontend package installation failed." }
} finally {
    Pop-Location
}

Write-Host "Setup complete. In VS Code, choose Terminal > Run Task > Start SkinMatch AI."
