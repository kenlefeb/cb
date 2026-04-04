import * as TaskManager from 'expo-task-manager';
import * as ExpoLocation from 'expo-location';
import { LocationConfig } from './LocationConfig';

export const BACKGROUND_LOCATION_TASK = 'background-location-task';

type UpdateHandler = (location: ExpoLocation.LocationObject) => void;
let updateHandler: UpdateHandler | null = null;

TaskManager.defineTask(BACKGROUND_LOCATION_TASK, ({ data, error }) => {
  if (error) return;
  if (data) {
    const { locations } = data as { locations: ExpoLocation.LocationObject[] };
    if (locations?.length && updateHandler) {
      updateHandler(locations[locations.length - 1]);
    }
  }
});

export const BackgroundLocationTask = {
  async start(): Promise<void> {
    const config = await LocationConfig.getConfig();
    await ExpoLocation.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: ExpoLocation.Accuracy.Balanced,
      distanceInterval: config.backgroundDistanceM,
      deferredUpdatesInterval: config.backgroundIntervalMs,
      pausesUpdatesAutomatically: true,
    });
  },

  async stop(): Promise<void> {
    await ExpoLocation.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
  },

  setUpdateHandler(handler: UpdateHandler): void {
    updateHandler = handler;
  },
};
