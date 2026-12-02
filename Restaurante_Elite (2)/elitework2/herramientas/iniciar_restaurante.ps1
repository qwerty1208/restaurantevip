$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
Write-Host '=== Restaurante Élite | Inicio local ===' -ForegroundColor Yellow
if (-not (Test-Path '.env')) {
  Write-Host 'Falta .env. Copiando .env.example...' -ForegroundColor Cyan
  Copy-Item '.env.example' '.env'
  Write-Host 'Edita .env y configura DATABASE_URL y SECRET_KEY antes de continuar.' -ForegroundColor Yellow
  notepad .env
  exit
}
if (-not (Test-Path '.venv')) { python -m venv .venv }
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt
Write-Host 'Aplicando scripts de base de datos...' -ForegroundColor Cyan
& .\.venv\Scripts\python.exe -m backend.db.ejecutor_scripts
Write-Host 'Iniciando servidor. Abre http://127.0.0.1:8000' -ForegroundColor Green
& .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
