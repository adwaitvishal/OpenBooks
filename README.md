# OpenBooks

A modern, professional accounting application built with C++23.

## Workflow

This project uses a "Node-like" workflow via the `ob.ps1` script.

### Prerequisites
- **CMake** (3.23+)
- **LLVM/Clang** (Recommended for Clang-Tidy and ASan)
- **vcpkg** (C++ Package Manager)

### Commands

Run these in PowerShell:

```powershell
# Setup environment and dependencies
./ob.ps1 setup

# Build the project
./ob.ps1 build

# Start the TUI application
./ob.ps1 start

# Run unit tests
./ob.ps1 test
```

## Architecture
- **Core Engine**: Isolated logic in `include/core/`. Strictly value semantics and smart pointers.
- **Money Class**: Fixed-point math (cents) using `int64_t`.
- **TUI**: Responsive terminal interface built with FTXUI.
- **LLVM Integration**: Clang-Tidy for linting and AddressSanitizer for memory safety.
