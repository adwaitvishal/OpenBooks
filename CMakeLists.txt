cmake_minimum_required(VERSION 3.23)
project(OpenBooks LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# LLVM Integration: Clang-Tidy
find_program(CLANG_TIDY_EXE NAMES "clang-tidy")
if(CLANG_TIDY_EXE)
    set(CMAKE_CXX_CLANG_TIDY "${CLANG_TIDY_EXE};-checks=-*,readability-*,bugprone-*,modernize-*,performance-*;--warnings-as-errors=*")
endif()

# LLVM Integration: AddressSanitizer (if supported)
if (MSVC)
    add_compile_options(/W4 /WX /permissive-)
    add_link_options(/INCREMENTAL:NO)
endif()

# Find dependencies via vcpkg
find_package(ftxui REQUIRED)
find_package(GTest REQUIRED)
find_package(unofficial-sqlite3 CONFIG REQUIRED)

include_directories(include)

# Core Library
file(GLOB_RECURSE CORE_SOURCES core/*.cpp)
add_library(core ${CORE_SOURCES})
target_link_libraries(core PRIVATE unofficial::sqlite3::sqlite3)

# Seeder Tool
add_executable(seeder_tool scripts/seeder_main.cpp)
target_link_libraries(seeder_tool PRIVATE core)

# TUI Executable
file(GLOB_RECURSE TUI_SOURCES tui/*.cpp)
add_executable(openbooks_tui ${TUI_SOURCES})
target_link_libraries(openbooks_tui PRIVATE core ftxui::screen ftxui::dom ftxui::component)

# Tests
enable_testing()
file(GLOB_RECURSE TEST_SOURCES tests/*.cpp)
foreach(test_file ${TEST_SOURCES})
    get_filename_component(test_name ${test_file} NAME_WE)
    add_executable(${test_name} ${test_file})
    target_link_libraries(${test_name} PRIVATE core GTest::gtest GTest::gtest_main)
    add_test(NAME ${test_name} COMMAND ${test_name})
endforeach()
