import { ProximityRange } from '../services/location/types';

export const CHANNEL_PRESETS: ProximityRange[] = [
  {
    channelId: 'local',
    radiusMeters: 8047,
    radiusMiles: 5,
    radiusKm: 8.047,
  },
  {
    channelId: 'regional',
    radiusMeters: 40234,
    radiusMiles: 25,
    radiusKm: 40.234,
  },
  {
    channelId: 'wide',
    radiusMeters: 80467,
    radiusMiles: 50,
    radiusKm: 80.467,
  },
];
