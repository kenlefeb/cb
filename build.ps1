# ProximityCB Build Script (PowerShell)
# This script provides different build options for the complete solution

param(
    [Parameter(Position=0)]
    [ValidateSet("backend-only", "mobile-android", "mobile-apple", "mobile-all", "full", "clean", "run-backend", "test", "help")]
    [string]$Action = "help"
)

# Colors for output
$Red = "Red"
$Green = "Green"
$Yellow = "Yellow"
$Blue = "Blue"

Write-Host "=== ProximityCB Build Script ===" -ForegroundColor $Blue
Write-Host ""

function Show-Usage {
    Write-Host "Usage: .\build.ps1 [option]" -ForegroundColor $Yellow
    Write-Host ""
    Write-Host "Options:"
    Write-Host "  backend-only     Build only backend projects (fastest)" -ForegroundColor $Green
    Write-Host "  mobile-android   Build backend + mobile (Android only)" -ForegroundColor $Green
    Write-Host "  mobile-apple     Build backend + mobile (iOS/Mac - requires Xcode)" -ForegroundColor $Green
    Write-Host "  mobile-all       Build backend + mobile (all platforms)" -ForegroundColor $Green
    Write-Host "  full             Build backend + shared (no mobile platforms)" -ForegroundColor $Green
    Write-Host "  clean            Clean all build outputs" -ForegroundColor $Green
    Write-Host "  run-backend      Build and run the backend API" -ForegroundColor $Green
    Write-Host "  test             Run all tests" -ForegroundColor $Green
    Write-Host ""
    Write-Host "Examples:"
    Write-Host "  .\build.ps1 backend-only      # Quick backend build"
    Write-Host "  .\build.ps1 mobile-android    # Build for Android development"
    Write-Host "  .\build.ps1 mobile-apple      # Build for iOS/Mac development"
    Write-Host "  .\build.ps1 run-backend       # Start the API server"
}

function Clean-Build {
    Write-Host "Cleaning build outputs..." -ForegroundColor $Yellow
    dotnet clean ProximityCB.sln
    Get-ChildItem -Path "src" -Recurse -Directory -Name "bin","obj" | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "Clean completed." -ForegroundColor $Green
}

function Build-Backend {
    Write-Host "Building backend projects..." -ForegroundColor $Yellow
    dotnet build src/backend/ProximityCB.Backend.sln --configuration Release
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Backend build completed successfully!" -ForegroundColor $Green
    } else {
        Write-Host "Backend build failed!" -ForegroundColor $Red
        exit 1
    }
}

function Build-MobileAndroid {
    Write-Host "Building backend + mobile (Android)..." -ForegroundColor $Yellow
    Build-Backend
    
    Write-Host "Building mobile app for Android..." -ForegroundColor $Yellow
    dotnet build src/mobile/ProximityCBApp/ProximityCBApp.csproj --configuration Release -p:BuildAndroidPlatforms=true
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Mobile (Android) build completed successfully!" -ForegroundColor $Green
    } else {
        Write-Host "Mobile (Android) build failed!" -ForegroundColor $Red
        exit 1
    }
}

function Build-MobileApple {
    Write-Host "Building backend + mobile (iOS/Mac)..." -ForegroundColor $Yellow
    Build-Backend
    
    Write-Host "Building mobile app for iOS/Mac..." -ForegroundColor $Yellow
    dotnet build src/mobile/ProximityCBApp/ProximityCBApp.csproj --configuration Release -p:BuildApplePlatforms=true
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Mobile (iOS/Mac) build completed successfully!" -ForegroundColor $Green
    } else {
        Write-Host "Mobile (iOS/Mac) build failed!" -ForegroundColor $Red
        exit 1
    }
}

function Build-MobileAll {
    Write-Host "Building backend + mobile (all platforms)..." -ForegroundColor $Yellow
    Build-Backend
    
    Write-Host "Building mobile app for all platforms..." -ForegroundColor $Yellow
    dotnet build src/mobile/ProximityCBApp/ProximityCBApp.csproj --configuration Release -p:BuildAllPlatforms=true
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Mobile (all platforms) build completed successfully!" -ForegroundColor $Green
    } else {
        Write-Host "Mobile (all platforms) build failed!" -ForegroundColor $Red
        exit 1
    }
}

function Build-Full {
    Write-Host "Building complete solution (backend + shared)..." -ForegroundColor $Yellow
    dotnet build ProximityCB.sln --configuration Release
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Full build completed successfully!" -ForegroundColor $Green
    } else {
        Write-Host "Full build failed!" -ForegroundColor $Red
        exit 1
    }
}

function Run-Tests {
    Write-Host "Running tests..." -ForegroundColor $Yellow
    dotnet test ProximityCB.sln --configuration Release --no-build
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Tests completed!" -ForegroundColor $Green
    } else {
        Write-Host "Tests failed!" -ForegroundColor $Red
        exit 1
    }
}

function Run-Backend {
    Write-Host "Building and running backend API..." -ForegroundColor $Yellow
    Build-Backend
    Write-Host "Starting API server..." -ForegroundColor $Yellow
    Write-Host "API will be available at: https://localhost:5001" -ForegroundColor $Blue
    Write-Host "Swagger UI will be available at: https://localhost:5001/swagger" -ForegroundColor $Blue
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor $Yellow
    Write-Host ""
    dotnet run --project src/backend/ProximityCB.Api/ProximityCB.Api.csproj --configuration Release
}

# Main script logic
switch ($Action) {
    "backend-only" { Build-Backend }
    "mobile-android" { Build-MobileAndroid }
    "mobile-apple" { Build-MobileApple }
    "mobile-all" { Build-MobileAll }
    "full" { Build-Full }
    "clean" { Clean-Build }
    "run-backend" { Run-Backend }
    "test" { Run-Tests }
    default { Show-Usage }
}

if ($Action -ne "help") {
    Write-Host ""
    Write-Host "=== Build script completed successfully! ===" -ForegroundColor $Green
}