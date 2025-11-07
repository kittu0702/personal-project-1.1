# Project Cleanup and Reorganization Script
# This script will clean up unnecessary files and reorganize the project structure

# Set error action preference
$ErrorActionPreference = "Continue"

# Function to create directory if it doesn't exist
function New-DirectoryIfNotExists {
    param (
        [string]$path
    )
    
    if (-not (Test-Path -Path $path)) {
        New-Item -ItemType Directory -Path $path -Force | Out-Null
        Write-Host "Created directory: $path" -ForegroundColor Green
    }
}

# Function to move files with logging
function Move-FileWithLog {
    param (
        [string]$source,
        [string]$destination
    )
    
    if (Test-Path $source) {
        try {
            $destDir = [System.IO.Path]::GetDirectoryName($destination)
            if (-not (Test-Path $destDir)) {
                New-DirectoryIfNotExists -path $destDir
            }
            
            Move-Item -Path $source -Destination $destination -Force -ErrorAction Stop
            Write-Host "Moved: $source -> $destination" -ForegroundColor Cyan
        } catch {
            Write-Host "Failed to move $source : $_" -ForegroundColor Red
        }
    }
}

# Function to remove files/directories with logging
function Remove-ItemWithLog {
    param (
        [string]$path,
        [switch]$Recurse
    )
    
    if (Test-Path $path) {
        try {
            if ($Recurse) {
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
$itemsToRemove = @(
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
    # Cache
    "**/.eslintcache", "**/.eslintrc.js", "**/bower_components"
)

# Remove files/directories matching patterns
foreach ($item in $itemsToRemove) {
    Get-ChildItem -Path $projectRoot -Include $item -Recurse -Force -ErrorAction SilentlyContinue | ForEach-Object {
        $isDirectory = $_.PSIsContainer
        if ($isDirectory) {
            Remove-ItemWithLog -path $_.FullName -Recurse
        } else {
            Remove-ItemWithLog -path $_.FullName
        }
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
    New-DirectoryIfNotExists -path $fullPath
}

# Move HTML files to public
$htmlFiles = Get-ChildItem -Path $frontendRoot -Filter "*.html" -File
foreach ($file in $htmlFiles) {
    $dest = Join-Path $frontendRoot "public" $file.Name
    Move-FileWithLog -source $file.FullName -destination $dest
}

# Move CSS files to styles
$cssFiles = Get-ChildItem -Path (Join-Path $frontendRoot "src") -Filter "*.css" -Recurse -File
foreach ($file in $cssFiles) {
    $destDir = Join-Path $frontendRoot "src\styles"
    if ($file.DirectoryName -ne $destDir) {
        $dest = Join-Path $destDir $file.Name
        Move-FileWithLog -source $file.FullName -destination $dest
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
        Move-FileWithLog -source $source -destination $dest
    }
}

# Step 3: Clean up empty directories
Write-Host "`nStep 3: Cleaning up empty directories..." -ForegroundColor Cyan

function Remove-EmptyDirectories($directory) {
    $subDirs = Get-ChildItem -Path $directory -Directory -Recurse -Force | 
               Sort-Object -Property FullName -Descending
    
    foreach ($dir in $subDirs) {
        $items = Get-ChildItem -Path $dir.FullName -Force -ErrorAction SilentlyContinue
        if ($null -eq $items -or $items.Count -eq 0) {
            try {
                Remove-Item -Path $dir.FullName -Force -Recurse -ErrorAction Stop
                Write-Host "Removed empty directory: $($dir.FullName)" -ForegroundColor DarkGray
            } catch {
                Write-Host "Failed to remove empty directory $($dir.FullName): $_" -ForegroundColor Red
            }
        }
    }
}

Remove-EmptyDirectories -directory $frontendRoot
Remove-EmptyDirectories -directory $backendRoot

Write-Host "`nProject cleanup completed successfully!" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Review the changes"
Write-Host "2. Run 'npm install' in both frontend and backend directories"
Write-Host "3. Test the application"
