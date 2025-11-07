# Cleanup and Reorganization Script

# Function to create directory if it doesn't exist
function Ensure-DirectoryExists($path) {
    if (-not (Test-Path $path)) {
        New-Item -ItemType Directory -Path $path -Force | Out-Null
        Write-Host "Created directory: $path" -ForegroundColor Green
    }
}

# Function to move files with logging
function Move-FilesWithLog($source, $destination) {
    if (Test-Path $source) {
        Get-ChildItem -Path $source | ForEach-Object {
            $destPath = Join-Path $destination $_.Name
            Move-Item -Path $_.FullName -Destination $destPath -Force -ErrorAction SilentlyContinue
            Write-Host "Moved: $($_.Name) to $destination" -ForegroundColor Cyan
        }
    }
}

# Clean up unnecessary files and directories
Write-Host "Cleaning up unnecessary files..." -ForegroundColor Yellow

# Remove common unnecessary files and directories
$itemsToRemove = @(
    "**\node_modules",
    "**\dist",
    "**\build",
    "**\.next",
    "**\coverage",
    "**\*.log",
    "**\*.log.*",
    "**\npm-debug.log*",
    "**\yarn-debug.log*",
    "**\yarn-error.log*",
    "**\Thumbs.db",
    "**\desktop.ini",
    "**\*.bak",
    "**\*.tmp",
    "**\*.temp"
)

foreach ($item in $itemsToRemove) {
    Get-ChildItem -Path . -Include $item -Recurse -Force -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
}

# Reorganize Frontend
Write-Host "`nReorganizing frontend..." -ForegroundColor Yellow

# Create frontend structure
$frontendDirs = @(
    "frontend\public\assets\images",
    "frontend\public\assets\fonts",
    "frontend\src\assets",
    "frontend\src\components\common",
    "frontend\src\components\layout",
    "frontend\src\components\ui",
    "frontend\src\pages",
    "frontend\src\styles\base",
    "frontend\src\styles\components",
    "frontend\src\styles\themes",
    "frontend\src\utils",
    "frontend\src\hooks",
    "frontend\src\context"
)

foreach ($dir in $frontendDirs) {
    Ensure-DirectoryExists $dir
}

# Move frontend files to new structure
Move-FilesWithLog "frontend\src\*.css" "frontend\src\styles\"
Move-FilesWithLog "frontend\src\*.scss" "frontend\src\styles\"

# Reorganize Backend
Write-Host "`nReorganizing backend..." -ForegroundColor Yellow

# Create backend structure
$backendDirs = @(
    "backend\src\controllers",
    "backend\src\models",
    "backend\src\routes",
    "backend\src\middleware",
    "backend\src\config",
    "backend\src\utils"
)

foreach ($dir in $backendDirs) {
    Ensure-DirectoryExists $dir
}

# Create/Update .gitignore
$gitignoreContent = @"
# Dependencies
/node_modules
/.pnp
.pnp.js

# Testing
/coverage

# Production
/build
/dist

# Misc
.DS_Store
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# IDE
.idea
.vscode
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?
"@

Set-Content -Path ".gitignore" -Value $gitignoreContent -Force

Write-Host "`nCleanup and reorganization complete!" -ForegroundColor Green
Write-Host "Please review the changes and run 'npm install' in both frontend and backend directories." -ForegroundColor Yellow
