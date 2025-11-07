# Force remove the server directory
$path = Join-Path $PSScriptRoot "server"
if (Test-Path $path) {
    Write-Host "Attempting to remove directory: $path"
    try {
        Remove-Item -Path $path -Recurse -Force -ErrorAction Stop
        Write-Host "Successfully removed directory: $path"
    } catch {
        Write-Host "Failed to remove directory: $path"
        Write-Host "Error: $_"
        Write-Host "Please close any programs that might be using this directory and try again."
    }
} else {
    Write-Host "Directory does not exist: $path"
}
