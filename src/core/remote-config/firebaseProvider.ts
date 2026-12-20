import { remoteConfigDefaults } from './defaults';
import { parseRemoteConfig } from './parse';
import type { RemoteConfigProvider } from './provider';
import { remoteConfigSchema, type RemoteConfig } from './schema';
import { readRemoteConfigSnapshot, writeRemoteConfigSnapshot } from './snapshot';

export const FIREBASE_REMOTE_CONFIG_KEY = 'storefront';

// Kept short so local, development, preview, and production demo builds can
// pick up a newly published template on the next launch. A live production
// app would normally keep the Firebase default of 12 hours.
export const REMOTE_CONFIG_FETCH_INTERVAL_MS = 0;

const SUPPORTED_SCHEMA_VERSION = 1;

function readStorefrontConfig(raw: string): RemoteConfig | undefined {
  try {
    const parsed = remoteConfigSchema.safeParse(JSON.parse(raw) as unknown);

    if (!parsed.success || parsed.data.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
      return undefined;
    }

    return parseRemoteConfig(parsed.data);
  } catch {
    return undefined;
  }
}

function readBootConfig(): RemoteConfig {
  return readRemoteConfigSnapshot() ?? parseRemoteConfig(remoteConfigDefaults);
}

export class FirebaseRemoteConfigProvider implements RemoteConfigProvider {
  private config: RemoteConfig = readBootConfig();

  getConfig(): RemoteConfig {
    return this.config;
  }

  async hydrate(): Promise<RemoteConfig> {
    try {
      // Jest does not intercept `import()` for these native modules.
      const { fetchAndActivate, getRemoteConfig, getValue } =
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require('@react-native-firebase/remote-config') as typeof import('@react-native-firebase/remote-config');
      const remoteConfig = getRemoteConfig();
      remoteConfig.defaultConfig = {
        [FIREBASE_REMOTE_CONFIG_KEY]: JSON.stringify(remoteConfigDefaults),
      };
      remoteConfig.settings = {
        minimumFetchIntervalMillis: REMOTE_CONFIG_FETCH_INTERVAL_MS,
        fetchTimeoutMillis: remoteConfig.settings.fetchTimeoutMillis,
      };
      await fetchAndActivate(remoteConfig);
      const next = readStorefrontConfig(
        getValue(remoteConfig, FIREBASE_REMOTE_CONFIG_KEY).asString(),
      );

      if (next) {
        writeRemoteConfigSnapshot(next);
      }
    } catch {
      // Keep the boot snapshot, or bundled defaults, for this session and the next launch.
    }

    return this.config;
  }
}
