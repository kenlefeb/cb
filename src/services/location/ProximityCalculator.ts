import { getDistance } from 'geolib';
import { LocationConfig } from './LocationConfig';
import { UserLocation, NearbyUser } from './types';

export const ProximityCalculator = {
  getDistance(
    pointA: { lat: number; lng: number },
    pointB: { lat: number; lng: number }
  ): number {
    return getDistance(
      { latitude: pointA.lat, longitude: pointA.lng },
      { latitude: pointB.lat, longitude: pointB.lng }
    );
  },

  async isInRange(
    userA: UserLocation,
    _userB: NearbyUser,
    userBCoords: { lat: number; lng: number },
    radiusMeters: number
  ): Promise<boolean> {
    const config = await LocationConfig.getConfig();
    const distance = this.getDistance(
      { lat: userA.latitude, lng: userA.longitude },
      userBCoords
    );
    const outOfRangeThreshold = radiusMeters * (1 + config.hysteresisPercent / 100);
    return distance <= outOfRangeThreshold;
  },

  async filterNearbyUsers(
    myLocation: UserLocation,
    users: NearbyUser[],
    coordsMap: Map<string, { lat: number; lng: number }>,
    radiusMeters: number
  ): Promise<NearbyUser[]> {
    const results: NearbyUser[] = [];
    for (const user of users) {
      const coords = coordsMap.get(user.userId);
      if (coords && await this.isInRange(myLocation, user, coords, radiusMeters)) {
        results.push(user);
      }
    }
    return results;
  },
};
