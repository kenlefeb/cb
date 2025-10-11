# ProximityCB - Complete Build Guide

This repository contains a complete ProximityCB solution with backend API, mobile app, and shared libraries.

## 🏗️ Project Structure

```
ProximityCB/
├── src/
│   ├── backend/               # .NET 9.0 Web API
│   │   ├── ProximityCB.Api/          # API controllers & startup
│   │   ├── ProximityCB.Application/  # Business logic
│   │   ├── ProximityCB.Domain/       # Domain models
│   │   ├── ProximityCB.Infrastructure/ # Data access & external services
│   │   └── Tests/
│   │       └── ProximityCB.Api.Tests/
│   ├── mobile/                # .NET MAUI Mobile App
│   │   └── ProximityCBApp/           # Cross-platform mobile app
│   └── shared/                # Shared Libraries
│       ├── ProximityCB.Shared.Contracts/
│       └── ProximityCB.Shared.Telemetry/
├── ProximityCB.sln           # Master solution file
├── build.sh                  # Build script (macOS/Linux)
└── build.ps1                 # Build script (Windows)
```

## 🚀 Quick Start

### Prerequisites

- **.NET 9.0 SDK** (recommended) or .NET 10.0 RC
- **Visual Studio 2022** or **VS Code** with C# extension
- For mobile development:
  - **Android SDK** (for Android builds)
  - **Xcode 26.0+** (for iOS/Mac builds)

### Build Options

We provide multiple build configurations to suit your development needs:

#### 1. Backend Only (Fastest) ⚡
```bash
# macOS/Linux
./build.sh backend-only

# Windows
.\build.ps1 backend-only

# Or directly with dotnet
dotnet build src/backend/ProximityCB.Backend.sln
```

#### 2. Backend + Mobile (Android) 📱
```bash
# macOS/Linux
./build.sh mobile-android

# Windows
.\build.ps1 mobile-android

# Or directly with dotnet
dotnet build src/mobile/ProximityCBApp/ProximityCBApp.csproj -p:BuildAndroidPlatforms=true
```

#### 3. Backend + Mobile (iOS/Mac) 🍎
```bash
# macOS/Linux
./build.sh mobile-apple

# Windows
.\build.ps1 mobile-apple

# Or directly with dotnet
dotnet build src/mobile/ProximityCBApp/ProximityCBApp.csproj -p:BuildApplePlatforms=true
```

#### 4. Everything (All Platforms) 🌐
```bash
# macOS/Linux
./build.sh mobile-all

# Windows
.\build.ps1 mobile-all

# Or directly with dotnet
dotnet build ProximityCB.sln -p:BuildAllPlatforms=true
```

## 🏃‍♂️ Running the Application

### Start Backend API
```bash
# Using build script
./build.sh run-backend

# Or directly
dotnet run --project src/backend/ProximityCB.Api/ProximityCB.Api.csproj
```

The API will be available at:
- **HTTPS**: https://localhost:5001
- **HTTP**: http://localhost:5000
- **Swagger UI**: https://localhost:5001/swagger

### Run Tests
```bash
# Using build script
./build.sh test

# Or directly
dotnet test ProximityCB.sln
```

## 🛠️ Development Setup

### Visual Studio / VS Code

1. Open `ProximityCB.sln` in your IDE
2. Set `ProximityCB.Api` as the startup project
3. Choose your target platform for the mobile app
4. Build and run!

### Command Line Development

```bash
# Clone and navigate to project
cd /path/to/ProximityCB

# Restore dependencies
dotnet restore ProximityCB.sln

# Build for your platform
./build.sh mobile-android  # or your preferred option

# Run the backend
./build.sh run-backend
```

## 📱 Mobile Platform Configuration

The mobile app automatically configures target frameworks based on your build parameters:

- **Default**: Android only (fastest, no additional tools required)
- **Android**: Requires Android SDK
- **iOS/Mac**: Requires Xcode 26.0+ with command line tools
- **All Platforms**: Requires both Android SDK and Xcode

### Xcode 26 Support

This project includes preview support for Xcode 26.0+ using .NET 9.0 with special target frameworks:
- `net9.0-ios26.0` for iOS
- `net9.0-maccatalyst26.0` for Mac Catalyst

## 🐛 Troubleshooting

### Common Issues

1. **Xcode Version Errors**
   - Ensure you have Xcode 26.0+ installed
   - Run `xcode-select --install` to install command line tools
   - Verify with `xcodebuild -version`

2. **Android SDK Missing**
   - Install Android SDK through Visual Studio or Android Studio
   - Set `ANDROID_HOME` environment variable
   - Or build with backend-only option: `./build.sh backend-only`

3. **Build Performance**
   - Use `backend-only` for fastest builds during API development
   - Use `mobile-android` for mobile development without iOS tools
   - Use `clean` option if you encounter cache issues

### Platform-Specific Builds

```bash
# Build only what you need
./build.sh backend-only      # API development
./build.sh mobile-android    # Android mobile development  
./build.sh mobile-apple      # iOS/Mac development
```

## 🔧 Advanced Configuration

### Custom Build Properties

You can override build behavior with MSBuild properties:

```bash
# Force specific platforms
dotnet build -p:BuildAllPlatforms=true
dotnet build -p:BuildAndroidPlatforms=true  
dotnet build -p:BuildApplePlatforms=true

# Build configurations
dotnet build --configuration Release
dotnet build --configuration Debug
```

### Solution Structure

- **Backend projects** target `.NET 9.0`
- **Mobile project** targets `.NET 9.0` with platform-specific extensions
- **Shared projects** target `.NET 9.0` for compatibility

## 📚 Next Steps

1. **Backend Development**: Start with `./build.sh run-backend`
2. **Mobile Development**: Use `./build.sh mobile-android` or `mobile-apple`
3. **Full Stack**: Use `./build.sh mobile-all` when ready for all platforms

## 🤝 Contributing

When contributing:

1. Always test with `./build.sh full` before submitting
2. Ensure both backend and mobile components build successfully
3. Run tests with `./build.sh test`
4. Update this README if you add new build configurations

---

**Happy coding!** 🚀