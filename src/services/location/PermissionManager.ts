import * as ExpoLocation from 'expo-location';
import { PermissionStatus } from './types';

function mapStatus(status: string): PermissionStatus {
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  if (status === 'undetermined') return 'undetermined';
  return 'restricted';
}

export const PermissionManager = {
  rationale:
    'AutoNet uses your location to connect you with nearby drivers on the same channel, just like a CB radio.',

  async requestPermission(type: 'foreground' | 'background'): Promise<PermissionStatus> {
    const response =
      type === 'foreground'
        ? await ExpoLocation.requestForegroundPermissionsAsync()
        : await ExpoLocation.requestBackgroundPermissionsAsync();

    return mapStatus(response.status);
  },

  async getPermissionStatus(): Promise<PermissionStatus> {
    const response = await ExpoLocation.getForegroundPermissionsAsync();
    return mapStatus(response.status);
  },
};
