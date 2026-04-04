import ngeohash from 'ngeohash';
import { LocationConfig } from './LocationConfig';

export const GeohashEncoder = {
  async encode(lat: number, lng: number): Promise<string> {
    const config = await LocationConfig.getConfig();
    return ngeohash.encode(lat, lng, config.geohashPrecision);
  },

  decode(geohash: string): { lat: number; lng: number } {
    const { latitude, longitude } = ngeohash.decode(geohash);
    return { lat: latitude, lng: longitude };
  },
};
