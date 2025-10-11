#!/bin/bash

# ProximityCB Build Script
# This script provides different build options for the complete solution

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== ProximityCB Build Script ===${NC}"
echo ""

# Function to print usage
print_usage() {
    echo "Usage: $0 [option]"
    echo ""
    echo "Options:"
    echo "  backend-only     Build only backend projects (fastest)"
    echo "  mobile-android   Build backend + mobile (Android only)"
    echo "  mobile-apple     Build backend + mobile (iOS/Mac - requires Xcode)"
    echo "  mobile-all       Build backend + mobile (all platforms)"
    echo "  full             Build backend + shared (no mobile platforms)"
    echo "  clean            Clean all build outputs"
    echo "  run-backend      Build and run the backend API"
    echo "  run-frontend     Start the web frontend server"
    echo "  run-fullstack    Run both backend API and web frontend"
    echo "  test             Run all tests"
    echo ""
    echo "Examples:"
    echo "  $0 backend-only      # Quick backend build"
    echo "  $0 mobile-android    # Build for Android development"
    echo "  $0 mobile-apple      # Build for iOS/Mac development"
    echo "  $0 run-backend       # Start the API server"
    echo "  $0 run-frontend      # Start the web frontend"
    echo "  $0 run-fullstack     # Start both backend + frontend"
}

# Function to clean builds
clean_build() {
    echo -e "${YELLOW}Cleaning build outputs...${NC}"
    dotnet clean ProximityCB.sln
    rm -rf src/*/bin src/*/obj
    rm -rf src/*/*/bin src/*/*/obj
    rm -rf src/*/*/*/bin src/*/*/*/obj
    echo -e "${GREEN}Clean completed.${NC}"
}

# Function to build backend only
build_backend() {
    echo -e "${YELLOW}Building backend projects...${NC}"
    dotnet build src/backend/ProximityCB.Backend.sln --configuration Release
    echo -e "${GREEN}Backend build completed successfully!${NC}"
}

# Function to build mobile for Android
build_mobile_android() {
    echo -e "${YELLOW}Building backend + mobile (Android)...${NC}"
    # First build backend
    build_backend
    
    # Then build mobile for Android
    echo -e "${YELLOW}Building mobile app for Android...${NC}"
    dotnet build src/mobile/ProximityCBApp/ProximityCBApp.csproj \
        --configuration Release \
        -p:BuildAndroidPlatforms=true
    echo -e "${GREEN}Mobile (Android) build completed successfully!${NC}"
}

# Function to build mobile for Apple platforms
build_mobile_apple() {
    echo -e "${YELLOW}Building backend + mobile (iOS/Mac)...${NC}"
    # First build backend
    build_backend
    
    # Then build mobile for Apple platforms
    echo -e "${YELLOW}Building mobile app for iOS/Mac...${NC}"
    dotnet build src/mobile/ProximityCBApp/ProximityCBApp.csproj \
        --configuration Release \
        -p:BuildApplePlatforms=true
    echo -e "${GREEN}Mobile (iOS/Mac) build completed successfully!${NC}"
}

# Function to build mobile for all platforms
build_mobile_all() {
    echo -e "${YELLOW}Building backend + mobile (all platforms)...${NC}"
    # First build backend
    build_backend
    
    # Then build mobile for all platforms
    echo -e "${YELLOW}Building mobile app for all platforms...${NC}"
    dotnet build src/mobile/ProximityCBApp/ProximityCBApp.csproj \
        --configuration Release \
        -p:BuildAllPlatforms=true
    echo -e "${GREEN}Mobile (all platforms) build completed successfully!${NC}"
}

# Function to build everything including tests (no mobile platforms)
build_full() {
    echo -e "${YELLOW}Building complete solution (backend + shared)...${NC}"
    dotnet build ProximityCB.sln --configuration Release
    echo -e "${GREEN}Full build completed successfully!${NC}"
}

# Function to run tests
run_tests() {
    echo -e "${YELLOW}Running tests...${NC}"
    dotnet test ProximityCB.sln --configuration Release --no-build
    echo -e "${GREEN}Tests completed!${NC}"
}

# Function to run backend
run_backend() {
    echo -e "${YELLOW}Building and running backend API...${NC}"
    build_backend
    echo -e "${YELLOW}Starting API server...${NC}"
    echo -e "${BLUE}API will be available at: http://localhost:5000${NC}"
    echo -e "${BLUE}Swagger UI will be available at: http://localhost:5000/swagger${NC}"
    echo -e "${YELLOW}Press Ctrl+C to stop the server${NC}"
    echo ""
    dotnet run --project src/backend/ProximityCB.Api/ProximityCB.Api.csproj --configuration Release
}

# Function to run frontend
run_frontend() {
    echo -e "${YELLOW}Starting web frontend server...${NC}"
    echo -e "${BLUE}Frontend will be available at: http://localhost:3000${NC}"
    echo -e "${BLUE}Make sure your API is running on http://localhost:5000${NC}"
    echo -e "${YELLOW}Press Ctrl+C to stop the server${NC}"
    echo ""
    python3 src/frontend/server.py
}

# Function to run full stack (backend + frontend)
run_fullstack() {
    echo -e "${YELLOW}Starting full-stack application...${NC}"
    echo -e "${BLUE}This will start both backend API and web frontend${NC}"
    echo ""
    
    # Check if tmux is available for split terminals
    if command -v tmux &> /dev/null; then
        echo -e "${YELLOW}Using tmux to run both servers...${NC}"
        echo -e "${BLUE}Backend API: http://localhost:5000${NC}"
        echo -e "${BLUE}Web Frontend: http://localhost:3000${NC}"
        echo -e "${YELLOW}Press Ctrl+C in each pane to stop servers${NC}"
        echo ""
        
        # Create new tmux session with split panes
        tmux new-session -d -s proximitycb
        tmux split-window -h -t proximitycb
        
        # Run backend in left pane
        tmux send-keys -t proximitycb:0.0 "./build.sh run-backend" Enter
        
        # Run frontend in right pane  
        tmux send-keys -t proximitycb:0.1 "./build.sh run-frontend" Enter
        
        # Attach to session
        tmux attach-session -t proximitycb
    else
        echo -e "${RED}tmux not found. Please install tmux or run servers separately:${NC}"
        echo -e "${YELLOW}Terminal 1: ./build.sh run-backend${NC}"
        echo -e "${YELLOW}Terminal 2: ./build.sh run-frontend${NC}"
        exit 1
    fi
}

# Main script logic
case "${1:-help}" in
    "backend-only")
        build_backend
        ;;
    "mobile-android")
        build_mobile_android
        ;;
    "mobile-apple")
        build_mobile_apple
        ;;
    "mobile-all")
        build_mobile_all
        ;;
    "full")
        build_full
        ;;
    "clean")
        clean_build
        ;;
    "run-backend")
        run_backend
        ;;
    "run-frontend")
        run_frontend
        ;;
    "run-fullstack")
        run_fullstack
        ;;
    "test")
        run_tests
        ;;
    "help"|*)
        print_usage
        exit 0
        ;;
esac

echo ""
echo -e "${GREEN}=== Build script completed successfully! ===${NC}"