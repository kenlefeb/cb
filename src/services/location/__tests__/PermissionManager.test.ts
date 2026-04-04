import * as ExpoLocation from 'expo-location';
import { PermissionManager } from '../PermissionManager';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  requestBackgroundPermissionsAsync: jest.fn(),
  getForegroundPermissionsAsync: jest.fn(),
}));

describe('PermissionManager', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('requestPermission', () => {
    it('calls requestForegroundPermissionsAsync for foreground type', async () => {
      (ExpoLocation.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });

      const result = await PermissionManager.requestPermission('foreground');
      expect(ExpoLocation.requestForegroundPermissionsAsync).toHaveBeenCalled();
      expect(result).toBe('granted');
    });

    it('calls requestBackgroundPermissionsAsync for background type', async () => {
      (ExpoLocation.requestBackgroundPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });

      const result = await PermissionManager.requestPermission('background');
      expect(ExpoLocation.requestBackgroundPermissionsAsync).toHaveBeenCalled();
      expect(result).toBe('granted');
    });

    it('returns denied when permission is denied', async () => {
      (ExpoLocation.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'denied',
      });

      const result = await PermissionManager.requestPermission('foreground');
      expect(result).toBe('denied');
    });
  });

  describe('getPermissionStatus', () => {
    it('returns correct status enum', async () => {
      (ExpoLocation.getForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });

      const result = await PermissionManager.getPermissionStatus();
      expect(result).toBe('granted');
    });

    it('returns undetermined when not yet requested', async () => {
      (ExpoLocation.getForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'undetermined',
      });

      const result = await PermissionManager.getPermissionStatus();
      expect(result).toBe('undetermined');
    });
  });

  describe('rationale', () => {
    it('provides a permission rationale string for UI consumption', () => {
      expect(PermissionManager.rationale).toBeTruthy();
      expect(typeof PermissionManager.rationale).toBe('string');
    });
  });
});
