import { clearAll } from '@/core/storage/kv';

import { remoteConfigDefaults } from './defaults';
import {
  FIREBASE_REMOTE_CONFIG_KEY,
  FirebaseRemoteConfigProvider,
  REMOTE_CONFIG_FETCH_INTERVAL_MS,
} from './firebaseProvider';
import { readRemoteConfigSnapshot, writeRemoteConfigSnapshot } from './snapshot';

const mockFetchAndActivate = jest.fn(async () => true);
const mockGetValue = jest.fn();
const mockRemoteConfig = {
  defaultConfig: {} as Record<string, string>,
  settings: {
    minimumFetchIntervalMillis: 43200000,
    fetchTimeoutMillis: 60000,
  },
};

jest.mock('@react-native-firebase/remote-config', () => ({
  getRemoteConfig: () => mockRemoteConfig,
  fetchAndActivate: () => mockFetchAndActivate(),
  getValue: () => mockGetValue(),
}));

const storedConfig = {
  ...remoteConfigDefaults,
  features: {
    search: { ...remoteConfigDefaults.features.search, debounceMs: 80 },
  },
};

describe('FirebaseRemoteConfigProvider', () => {
  beforeEach(() => {
    clearAll();
    mockFetchAndActivate.mockClear();
    mockGetValue.mockReset();
    mockRemoteConfig.defaultConfig = {};
    mockRemoteConfig.settings = {
      minimumFetchIntervalMillis: 43200000,
      fetchTimeoutMillis: 60000,
    };
  });

  it('returns bundled defaults before hydrate when storage is empty', () => {
    expect(new FirebaseRemoteConfigProvider().getConfig()).toEqual(remoteConfigDefaults);
  });

  it('returns the stored hydrated config before the Firebase fetch', () => {
    writeRemoteConfigSnapshot(storedConfig);

    expect(new FirebaseRemoteConfigProvider().getConfig().features.search.debounceMs).toBe(80);
  });

  it('writes the fetched config to storage without changing the current session', async () => {
    writeRemoteConfigSnapshot(storedConfig);
    mockGetValue.mockReturnValue({
      asString: () =>
        JSON.stringify({
          ...remoteConfigDefaults,
          features: {
            search: { ...remoteConfigDefaults.features.search, debounceMs: 50 },
          },
        }),
    });

    const provider = new FirebaseRemoteConfigProvider();
    const config = await provider.hydrate();

    expect(mockRemoteConfig.defaultConfig[FIREBASE_REMOTE_CONFIG_KEY]).toBe(
      JSON.stringify(remoteConfigDefaults),
    );
    expect(mockRemoteConfig.settings.minimumFetchIntervalMillis).toBe(
      REMOTE_CONFIG_FETCH_INTERVAL_MS,
    );
    expect(mockFetchAndActivate).toHaveBeenCalledTimes(1);
    expect(config.features.search.debounceMs).toBe(80);
    expect(provider.getConfig().features.search.debounceMs).toBe(80);
    expect(readRemoteConfigSnapshot()?.features.search.debounceMs).toBe(50);
    expect(new FirebaseRemoteConfigProvider().getConfig().features.search.debounceMs).toBe(50);
  });

  it('keeps the stored config when Firebase fetch fails', async () => {
    writeRemoteConfigSnapshot(storedConfig);
    mockFetchAndActivate.mockRejectedValueOnce(new Error('offline'));

    const provider = new FirebaseRemoteConfigProvider();
    await expect(provider.hydrate()).resolves.toEqual(
      expect.objectContaining({
        features: expect.objectContaining({
          search: expect.objectContaining({ debounceMs: 80 }),
        }),
      }),
    );
    expect(readRemoteConfigSnapshot()?.features.search.debounceMs).toBe(80);
  });

  it('keeps bundled defaults when Firebase fetch fails and storage is empty', async () => {
    mockFetchAndActivate.mockRejectedValueOnce(new Error('offline'));

    const provider = new FirebaseRemoteConfigProvider();
    await expect(provider.hydrate()).resolves.toEqual(remoteConfigDefaults);
    expect(readRemoteConfigSnapshot()).toBeUndefined();
  });
});
