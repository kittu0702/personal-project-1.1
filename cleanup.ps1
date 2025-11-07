# Remove node_modules directories
Remove-Item -Path ".\**\node_modules" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "Removed node_modules directories" -ForegroundColor Green

# Remove build directories
Remove-Item -Path ".\**\dist" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path ".\**\.next" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path ".\**\build" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "Removed build directories" -ForegroundColor Green

# Remove cache directories
Remove-Item -Path ".\**\.cache" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path ".\**\coverage" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "Removed cache directories" -ForegroundColor Green

# Remove log files
Remove-Item -Path ".\**\*.log" -Force -ErrorAction SilentlyContinue
Write-Host "Removed log files" -ForegroundColor Green

# Remove OS specific files
Remove-Item -Path ".\**\Thumbs.db" -Force -ErrorAction SilentlyContinue
Remove-Item -Path ".\**\desktop.ini" -Force -ErrorAction SilentlyContinue
Write-Host "Removed system files" -ForegroundColor Green

# Remove IDE specific files
Remove-Item -Path ".\**\.vscode" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path ".\**\.idea" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "Removed IDE files" -ForegroundColor Green

Write-Host "\nCleanup complete!" -ForegroundColor Green
Write-Host "You may want to run 'npm install' to restore dependencies." -ForegroundColor Yellow
