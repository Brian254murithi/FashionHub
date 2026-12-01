# FSHION HUB - Start Development Site
# Right-click this file -> "Run with PowerShell" (you may need: Set-ExecutionPolicy -Scope Process Bypass)

$root = $PSScriptRoot
$backend = Join-Path $root 'backend'
$frontend = Join-Path $root 'frontend'

Write-Host "Starting FSHION HUB..." -ForegroundColor Cyan

# Check if ports are already in use
foreach ($port in 8000, 5173) {
    $existing = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    if ($existing) {
        Write-Host "Port $port already in use (PID $($existing[0].OwningProcess)). Skipping that server." -ForegroundColor Yellow
    }
}

# Start backend in a new PowerShell window
if (-not (Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue)) {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; Write-Host 'FSHION HUB BACKEND - port 8000' -ForegroundColor Cyan; python manage.py runserver 0.0.0.0:8000 --noreload"
    Write-Host "Backend starting at http://localhost:8000" -ForegroundColor Green
}

# Start frontend in a new PowerShell window
if (-not (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue)) {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; Write-Host 'FSHION HUB FRONTEND - port 5173' -ForegroundColor Cyan; cmd /c 'node node_modules/vite/bin/vite.js --host 0.0.0.0 --port 5173'"
    Write-Host "Frontend starting at http://localhost:5173" -ForegroundColor Green
}

Write-Host ""
Write-Host "Open the site at: http://localhost:5173" -ForegroundColor White
Write-Host "API docs at:     http://localhost:8000/api/docs/" -ForegroundColor White
Write-Host ""
Write-Host "Demo accounts:" -ForegroundColor White
Write-Host "  Admin:    admin@fshionhub.co.ke / admin123" -ForegroundColor Gray
Write-Host "  Customer: customer@example.com / customer123" -ForegroundColor Gray
