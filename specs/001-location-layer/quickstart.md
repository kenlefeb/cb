# Quickstart: Location Layer

**Branch**: `001-location-layer`

## Prerequisites

- Node.js 18+
- Expo CLI (`npx expo`)
- iOS Simulator or physical device (background location requires physical device)

## Install Dependencies

```bash
npx expo install expo-location expo-task-manager
npm install geolib ngeohash
npm install -D @types/ngeohash
```

## Configure app.json

Add background location mode for iOS:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "AutoNet uses your location to connect you with nearby drivers on the same channel, just like a CB radio.",
        "NSLocationAlwaysAndWhenInUseUsageDescription": "AutoNet uses background location to keep you connected to nearby drivers even when the app is in the background.",
        "UIBackgroundModes": ["location"]
      }
    },
    "android": {
      "permissions": [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION"
      ]
    }
  }
}
```

## Run Tests

```bash
npm test -- --testPathPattern=services/location
```

## Key Files

| File | Purpose |
|------|---------|
| `src/services/location/LocationService.ts` | Core tracking orchestrator |
| `src/services/location/PermissionManager.ts` | Permission request/check |
| `src/services/location/ProximityCalculator.ts` | Distance + hysteresis |
| `src/services/location/GeohashEncoder.ts` | Lat/lng → geohash |
| `src/services/location/BackgroundLocationTask.ts` | Background task definition |
| `src/services/location/LocationConfig.ts` | Configurable thresholds |
| `src/hooks/useLocation.ts` | React hook for UI consumption |

## Verify It Works

1. Run on iOS Simulator: `npx expo start --ios`
2. Grant location permission when prompted
3. Check console for location updates (logged at debug level)
4. Test proximity: Use Simulator's location simulation to set two different coordinates
