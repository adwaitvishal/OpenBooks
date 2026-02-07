Param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("setup", "build", "start", "test", "seed")]
    $Action
)

$BuildDir = "build"

switch ($Action) {
    "seed" {
        Write-Host "Resetting and Seeding Database..." -ForegroundColor Yellow
        if (Test-Path "openbooks.db") {
            Remove-Item "openbooks.db" -Force
        }
        # Build first to ensure seeder_tool exists
        cmake --build $BuildDir --target seeder_tool
        & "$BuildDir/seeder_tool.exe"
    }
    "setup" {
        Write-Host "Setting up OpenBooks..." -ForegroundColor Cyan
        if (-not (Get-Command "cmake" -ErrorAction SilentlyContinue)) {
            Write-Error "CMake is not installed. Please install CMake."
            return
        }
        if (-not (Get-Command "vcpkg" -ErrorAction SilentlyContinue)) {
            Write-Host "vcpkg not found in PATH. Checking for local vcpkg..." -ForegroundColor Yellow
            # Add logic here to install vcpkg if needed, but for now we assume it's available or user will install it.
            Write-Warning "Please ensure vcpkg is installed and in your PATH."
        }
        cmake -B $BuildDir -S . -DCMAKE_TOOLCHAIN_FILE="$env:VCPKG_ROOT/scripts/buildsystems/vcpkg.cmake"
    }
    "build" {
        Write-Host "Building OpenBooks..." -ForegroundColor Cyan
        cmake --build $BuildDir
    }
    "start" {
        Write-Host "Starting OpenBooks TUI..." -ForegroundColor Green
        & "$BuildDir/openbooks_tui.exe"
    }
    "test" {
        Write-Host "Running tests..." -ForegroundColor Yellow
        cd $BuildDir
        ctest --output-on-failure
        cd ..
    }
}
