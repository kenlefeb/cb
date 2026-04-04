import * as ExpoLocation from 'expo-location';
import { LocationConfig } from '../LocationConfig';

// Capture the defineTask callback
let capturedTaskCallback: Function | null = null;

jest.mock('expo-task-manager', () => ({
  defineTask: jest.fn((name: string, cb: Function) => {
    capturedTaskCallback = cb;
  }),
}));

jest.mock('expo-location', () => ({
  startLocationUpdatesAsync: jest.fn(),
  stopLocationUpdatesAsync: jest.fn(),
  Accuracy: {
    Balanced: 3,
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn(),
}));

// Import AFTER mocks are set up so defineTask captures the callback
const { BackgroundLocationTask, BACKGROUND_LOCATION_TASK } = require('../BackgroundLocationTask');
const TaskManager = require('expo-task-manager');

describe('BackgroundLocationTask', () => {
  it('registers task with expo-task-manager defineTask', () => {
    // Check before clearAllMocks — defineTask is called at module load time
    expect(TaskManager.defineTask).toHaveBeenCalledWith(
      BACKGROUND_LOCATION_TASK,
      expect.any(Function)
    );
  });

  beforeEach(() => {
    LocationConfig.reset();
  });

  describe('start', () => {
    it('calls startLocationUpdatesAsync with config values', async () => {
      await BackgroundLocationTask.start();

      expect(ExpoLocation.startLocationUpdatesAsync).toHaveBeenCalledWith(
        BACKGROUND_LOCATION_TASK,
        expect.objectContaining({
          accuracy: ExpoLocation.Accuracy.Balanced,
          distanceInterval: 800,
          deferredUpdatesInterval: 60000,
          pausesUpdatesAutomatically: true,
        })
      );
    });
  });

  describe('stop', () => {
    it('calls stopLocationUpdatesAsync', async () => {
      await BackgroundLocationTask.stop();

      expect(ExpoLocation.stopLocationUpdatesAsync).toHaveBeenCalledWith(
        BACKGROUND_LOCATION_TASK
      );
    });
  });

  describe('task callback', () => {
    it('passes location data to the registered handler', () => {
      expect(capturedTaskCallback).toBeTruthy();

      const onUpdate = jest.fn();
      BackgroundLocationTask.setUpdateHandler(onUpdate);

      capturedTaskCallback!({
        data: {
          locations: [
            {
              coords: {
                latitude: 40.7128,
                longitude: -74.006,
                accuracy: 10,
                altitude: null,
                altitudeAccuracy: null,
                heading: null,
                speed: null,
              },
              timestamp: 1000000,
            },
          ],
        },
        error: null,
        executionInfo: {},
      });

      expect(onUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          coords: expect.objectContaining({ latitude: 40.7128 }),
        })
      );
    });
  });
});
