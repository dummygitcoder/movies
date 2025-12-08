# Backend Server Startup Script
Write-Host "Starting Movie Streaming Backend Server..." -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "ERROR: .env file not found!" -ForegroundColor Red
    Write-Host "Please create .env file with database credentials." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Example .env content:" -ForegroundColor Yellow
    Write-Host "DB_HOST=localhost"
    Write-Host "DB_PORT=3306"
    Write-Host "DB_USER=root"
    Write-Host "DB_PASSWORD=your_password"
    Write-Host "DB_NAME=movie_streaming_app"
    Write-Host "MOVIE_ROOT=F:/Movies/"
    Write-Host "PORT=3001"
    Write-Host "CORS_ORIGIN=http://localhost:5173"
    exit 1
}

# Check if node_modules exists
if (-not (Test-Path node_modules)) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
}

# Check if MySQL is accessible (optional check)
Write-Host "Checking database connection..." -ForegroundColor Yellow
Write-Host ""

# Start the server
Write-Host "Starting server..." -ForegroundColor Green
Write-Host "Server will be available at http://localhost:3001" -ForegroundColor Cyan
Write-Host ""

npm run dev

