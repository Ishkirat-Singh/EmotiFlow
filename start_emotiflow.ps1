$currentDir = "d:\GitHub Projects\emotiflow"
$backendDir = "$currentDir\backend"
$frontendFile = "$currentDir\frontend\index.html"

# Start Backend in a new window
Write-Host "Starting Backend Server..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$currentDir\venv\Scripts\Activate.ps1'; cd '$backendDir'; uvicorn main:app --reload --host 0.0.0.0 --port 8000"

# Wait a bit for server to start
Start-Sleep -Seconds 5

# Open Frontend
Write-Host "Opening Frontend..."
Start-Process $frontendFile
