import { remoteConfigDefaults } from './defaults';
import { FIREBASE_REMOTE_CONFIG_KEY, FirebaseRemoteConfigProvider } from './firebaseProvider';

const mockFetchAndActivate = jest.fn(async () => true);
const mockGetValue = jest.fn();
const mockRemoteConfig = {
  defaultConfig: {} as Record<string, string>,
};

jest.mock('@react-native-firebase/remote-config', () => ({
  getRemoteConfig: () => mockRemoteConfig,
  fetchAndActivate: () => mockFetchAndActivate(),
  getValue: () => mockGetValue(),
}));

describe('FirebaseRemoteConfigProvider', () => {
  beforeEach(() => {
    mockFetchAndActivate.mockClear();
    mockGetValue.mockReset();
    mockRemoteConfig.defaultConfig = {};
  });

  it('returns bundled defaults before hydrate', () => {
    expect(new FirebaseRemoteConfigProvider().getConfig()).toEqual(remoteConfigDefaults);
  });

  it('parses the storefront JSON parameter after fetch', async () => {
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
    expect(mockFetchAndActivate).toHaveBeenCalledTimes(1);
    expect(config.features.search.debounceMs).toBe(50);
    expect(provider.getConfig().features.search.debounceMs).toBe(50);
  });

  it('keeps defaults when Firebase fetch fails', async () => {
    mockFetchAndActivate.mockRejectedValueOnce(new Error('offline'));

    const provider = new FirebaseRemoteConfigProvider();
    await expect(provider.hydrate()).resolves.toEqual(remoteConfigDefaults);
  });
});
