# Move frontend files to new structure

# Move HTML files to public
Move-Item -Path "frontend\src\*.html" -Destination "frontend\public\" -Force -ErrorAction SilentlyContinue

# Move assets
if (Test-Path "frontend\src\assets") {
    Move-Item -Path "frontend\src\assets\*" -Destination "frontend\public\assets\" -Force -ErrorAction SilentlyContinue
}

# Move styles
if (Test-Path "frontend\src\styles") {
    # Move base styles
    $baseStyles = @('reset.css', 'variables.css', 'typography.css')
    foreach ($file in $baseStyles) {
        if (Test-Path "frontend\src\styles\$file") {
            Move-Item -Path "frontend\src\styles\$file" -Destination "frontend\src\styles\base\" -Force -ErrorAction SilentlyContinue
        }
    }
    
    # Move component styles
    $componentStyles = Get-ChildItem -Path "frontend\src\styles\" -Filter "*.css" | Where-Object { $_.Name -notin $baseStyles }
    foreach ($file in $componentStyles) {
        Move-Item -Path $file.FullName -Destination "frontend\src\styles\components\" -Force -ErrorAction SilentlyContinue
    }
}

# Move components
if (Test-Path "frontend\src\components") {
    $layoutComponents = @('Header', 'Footer', 'Layout', 'Navbar')
    $uiComponents = @('Button', 'Card', 'Modal', 'Form')
    
    Get-ChildItem -Path "frontend\src\components\" -File -Recurse | ForEach-Object {
        $name = $_.BaseName
        $destination = if ($layoutComponents -contains $name) {
            "frontend\src\components\layout\"
        } elseif ($uiComponents -contains $name) {
            "frontend\src\components\ui\"
        } else {
            "frontend\src\components\common\"
        }
        Move-Item -Path $_.FullName -Destination $destination -Force -ErrorAction SilentlyContinue
    }
}

# Move pages
if (Test-Path "frontend\src\pages") {
    Get-ChildItem -Path "frontend\src\pages\" -Directory | ForEach-Object {
        $pageName = $_.Name
        if (Test-Path "frontend\src\pages\$pageName\$pageName.jsx") {
            Move-Item -Path "frontend\src\pages\$pageName\$pageName.jsx" -Destination "frontend\src\pages\$pageName\index.jsx" -Force -ErrorAction SilentlyContinue
        }
    }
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

Write-Host "Reorganization complete!" -ForegroundColor Green
Write-Host "Please review the changes and commit them to version control." -ForegroundColor Yellow
