# Project Cleanup and Reorganization Script
# This script will clean up unnecessary files and reorganize the project structure

# Set error action preference
$ErrorActionPreference = "Stop"

# Function to create directory if it doesn't exist
function Ensure-DirectoryExists($path) {
    if (-not (Test-Path -Path $path)) {
        New-Item -ItemType Directory -Path $path -Force | Out-Null
        Write-Host "Created directory: $path" -ForegroundColor Green
    }
}

# Function to move files with logging
function Move-FilesWithLog($source, $destination) {
    if (Test-Path $source) {
        Move-Item -Path $source -Destination $destination -Force -ErrorAction SilentlyContinue
        if ($?) {
            Write-Host "Moved: $source -> $destination" -ForegroundColor Cyan
        } else {
            Write-Host "Failed to move: $source" -ForegroundColor Red
        }
    }
}

# Function to remove files/directories with logging
function Remove-WithLog($path, $isDirectory = $false) {
    if (Test-Path $path) {
        try {
            if ($isDirectory) {
                Remove-Item -Path $path -Recurse -Force -ErrorAction Stop
            } else {
                Remove-Item -Path $path -Force -ErrorAction Stop
            }
            Write-Host "Removed: $path" -ForegroundColor Yellow
        } catch {
            Write-Host "Failed to remove $path : $_" -ForegroundColor Red
        }
    }
}

# Start the cleanup and reorganization
Write-Host "Starting project cleanup and reorganization..." -ForegroundColor Green

# Define project root
$projectRoot = "C:\Users\korad\CascadeProjects\personal-website"
$frontendRoot = Join-Path $projectRoot "frontend"
$backendRoot = Join-Path $projectRoot "backend"

# Step 1: Clean up unnecessary files and directories
Write-Host "`nStep 1: Cleaning up unnecessary files..." -ForegroundColor Cyan

# Common patterns to remove
$patternsToRemove = @(
    # Build artifacts
    "**/dist", "**/build", "**/.next", "**/out", "**/coverage",
    # Dependencies and packages
    "**/node_modules", "**/.pnp", "**/.pnp.js",
    # Testing
    "**/__tests__", "**/__mocks__", "**/*.test.*", "**/*.spec.*",
    # Logs
    "**/*.log", "**/npm-debug.log*", "**/yarn-debug.log*", "**/yarn-error.log*",
    # Environment
    "**/.env.local", "**/.env.development.local", "**/.env.test.local", "**/.env.production.local",
    # Editor directories and files
    "**/.idea", "**/.vscode", "**/*.suo", "**/*.ntvs*", "**/*.njsproj", "**/*.sln", "**/*.sw?",
    # OS generated files
    "**/Thumbs.db", "**/ehthumbs.db", "**/Desktop.ini", "**/.DS_Store",
    # Temp files
    "**/*.tmp", "**/*.bak", "**/*.swp", "**/*.swo",
    # Specific files
    "**/.eslintcache", "**/.eslintrc.js", "**/bower_components"
)

# Remove files/directories matching patterns
foreach ($pattern in $patternsToRemove) {
    Get-ChildItem -Path $projectRoot -Include $pattern -Recurse -Force -ErrorAction SilentlyContinue | ForEach-Object {
        $isDirectory = $_.PSIsContainer
        Remove-WithLog -Path $_.FullName -isDirectory $isDirectory
    }
}

# Step 2: Reorganize frontend structure
Write-Host "`nStep 2: Reorganizing frontend structure..." -ForegroundColor Cyan

# Create frontend directories
$frontendDirs = @(
    "src/assets/images",
    "src/assets/fonts",
    "src/components/common",
    "src/components/layout",
    "src/components/ui",
    "src/pages",
    "src/styles/base",
    "src/styles/components",
    "src/styles/themes",
    "src/hooks",
    "src/context",
    "src/utils",
    "public"
)

foreach ($dir in $frontendDirs) {
    $fullPath = Join-Path $frontendRoot $dir
    Ensure-DirectoryExists -path $fullPath
}

# Move frontend files to new locations
# Move HTML files to public
Get-ChildItem -Path $frontendRoot -Filter "*.html" -File | ForEach-Object {
    Move-FilesWithLog -source $_.FullName -destination (Join-Path $frontendRoot "public" $_.Name)
}

# Move CSS files to styles
Get-ChildItem -Path (Join-Path $frontendRoot "src") -Filter "*.css" -Recurse -File | ForEach-Object {
    $destDir = Join-Path $frontendRoot "src\styles"
    if ($_.DirectoryName -ne $destDir) {
        Move-FilesWithLog -source $_.FullName -destination (Join-Path $destDir $_.Name)
    }
}

# Move components to appropriate locations
$componentMap = @{
    "App.jsx" = "src/App.jsx"
    "main.jsx" = "src/main.jsx"
    # Add more specific file mappings as needed
}

foreach ($file in $componentMap.Keys) {
    $source = Join-Path $frontendRoot $file
    $dest = Join-Path $frontendRoot $componentMap[$file]
    if (Test-Path $source) {
        $destDir = [System.IO.Path]::GetDirectoryName($dest)
        Ensure-DirectoryExists -path $destDir
        Move-FilesWithLog -source $source -destination $dest
    }
}

# Step 3: Reorganize backend structure
Write-Host "`nStep 3: Reorganizing backend structure..." -ForegroundColor Cyan

# Create backend directories
$backendDirs = @(
    "src/controllers",
    "src/models",
    "src/routes",
    "src/middleware",
    "src/config",
    "src/utils",
    "src/interfaces",
    "src/services",
    "src/validators",
    "tests/unit",
    "tests/integration"
)

foreach ($dir in $backendDirs) {
    $fullPath = Join-Path $backendRoot $dir
    Ensure-DirectoryExists -path $fullPath
}

# Move backend files to appropriate locations
$backendFiles = Get-ChildItem -Path $backendRoot -File -Recurse | 
    Where-Object { $_.Extension -in ".ts", ".js" -and $_.DirectoryName -ne $backendRoot }

foreach ($file in $backendFiles) {
    $relativePath = $file.FullName.Substring($backendRoot.Length + 1)
    $newPath = Join-Path $backendRoot "src" $relativePath
    $newDir = [System.IO.Path]::GetDirectoryName($newPath)
    
    if (-not (Test-Path $newDir)) {
        Ensure-DirectoryExists -path $newDir
    }
    
    if ($file.FullName -ne $newPath) {
        Move-FilesWithLog -source $file.FullName -destination $newPath
    }
}

# Move root backend files to src if they're source files
$rootBackendFiles = Get-ChildItem -Path $backendRoot -File | 
    Where-Object { $_.Extension -in ".ts", ".js" -and $_.Name -notin "package.json", "package-lock.json" }

foreach ($file in $rootBackendFiles) {
    $newPath = Join-Path $backendRoot "src" $file.Name
    if (-not (Test-Path $newPath)) {
        Move-FilesWithLog -source $file.FullName -destination $newPath
    }
}

# Step 4: Update .gitignore
Write-Host "`nStep 4: Updating .gitignore..." -ForegroundColor Cyan

$gitignorePath = Join-Path $projectRoot ".gitignore"
$gitignoreContent = @"
# Dependencies
node_modules/
/.pnp
.pnp.js

# Testing
/coverage

# Production
/build
/dist
.next/
out/

# Misc
.DS_Store
*.pem

# Debug logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Local env files
.env.local
.env.development.local
.env.test.local
.env.production.local

# Editor directories and files
.idea
.vscode
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Project specific
.env

# Frontend specific
/frontend/dist
/frontend/.svelte-kit
/frontend/build
/frontend/node_modules

# Backend specific
/backend/dist
/backend/node_modules
"@

Set-Content -Path $gitignorePath -Value $gitignoreContent -Force
Write-Host "Updated .gitignore" -ForegroundColor Green

# Step 5: Clean up empty directories
Write-Host "`nStep 5: Cleaning up empty directories..." -ForegroundColor Cyan

function Remove-EmptyDirectories($directory) {
    $subDirs = Get-ChildItem -Path $directory -Directory -Recurse -Force | 
               Sort-Object -Property FullName -Descending
    
    foreach ($dir in $subDirs) {
        $items = Get-ChildItem -Path $dir.FullName -Force
        if ($items.Count -eq 0) {
            Remove-Item -Path $dir.FullName -Force -ErrorAction SilentlyContinue
            if ($?) {
                Write-Host "Removed empty directory: $($dir.FullName)" -ForegroundColor DarkGray
            }
        }
    }
}

Remove-EmptyDirectories -directory $frontendRoot
Remove-EmptyDirectories -directory $backendRoot

Write-Host "`nProject cleanup and reorganization completed successfully!" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Review the changes"
Write-Host "2. Run 'npm install' in both frontend and backend directories"
Write-Host "3. Test the application"
