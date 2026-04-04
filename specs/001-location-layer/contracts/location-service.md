# Contract: Location Service

**Module**: `src/services/location/`  
**Consumers**: Channel system (spec 005), Presence system (spec 004), Backend relay (spec 007)

## Public Interface

### LocationService

| Method | Input | Output | Description |
|--------|-------|--------|-------------|
| `requestPermission(type)` | `'foreground' \| 'background'` | `PermissionStatus` | Request location permission from user |
| `getPermissionStatus()` | — | `PermissionStatus` | Check current permission state |
| `startTracking()` | — | `void` | Begin foreground location tracking |
| `stopTracking()` | — | `void` | Stop all location tracking |
| `getCurrentLocation()` | — | `UserLocation \| null` | Get latest known position |
| `getCoarsenedLocation()` | — | `{ geohash: string; timestamp: number } \| null` | Get geohash-only position (safe for server) |
| `onLocationUpdate(callback)` | `(location: UserLocation) => void` | `() => void` (unsubscribe) | Subscribe to location changes |

### ProximityCalculator

| Method | Input | Output | Description |
|--------|-------|--------|-------------|
| `isInRange(userA, userB, radiusMeters)` | `UserLocation, NearbyUser, number` | `boolean` | Check if two users are within radius (with hysteresis) |
| `getDistance(pointA, pointB)` | `{lat, lng}, {lat, lng}` | `number` (meters) | Haversine distance between two points |
| `filterNearbyUsers(myLocation, users, radiusMeters)` | `UserLocation, NearbyUser[], number` | `NearbyUser[]` | Filter users to those in range |

### GeohashEncoder

| Method | Input | Output | Description |
|--------|-------|--------|-------------|
| `encode(lat, lng)` | `number, number` | `string` | Encode to geohash at configured precision |
| `decode(geohash)` | `string` | `{ lat: number, lng: number }` | Decode geohash to approximate center point |

### useLocation (React Hook)

| Property | Type | Description |
|----------|------|-------------|
| `location` | `UserLocation \| null` | Current position |
| `permissionStatus` | `PermissionStatus` | Current permission state |
| `isStale` | `boolean` | True if location older than staleness timeout |
| `isTracking` | `boolean` | Whether active tracking is running |
| `accuracy` | `'high' \| 'medium' \| 'low' \| 'none'` | Current accuracy assessment |
| `requestPermission(type)` | `function` | Request permission |

## Types

```typescript
type PermissionStatus = 'granted' | 'denied' | 'undetermined' | 'restricted';
type LocationSource = 'gps' | 'network' | 'cached';
type SignalFreshness = 'fresh' | 'recent' | 'stale';
```

## Server-Bound Payload (outbound only)

The **only** location data that may leave the device:

```
{
  geohash: string,      // Coarsened position (~1.2 km cell)
  timestamp: number,     // When position was determined
  accuracy: 'high' | 'medium' | 'low'  // Qualitative accuracy
}
```

**Never transmitted**: `latitude`, `longitude`, `source`, or any other precise position data.
