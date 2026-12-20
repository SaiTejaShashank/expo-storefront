import { remoteConfigDefaults } from './defaults';
import { parseRemoteConfig } from './parse';
import type { RemoteConfigProvider } from './provider';
import type { RemoteConfig } from './schema';

export const FIREBASE_REMOTE_CONFIG_KEY = 'storefront';

function readStorefrontConfig(raw: string): RemoteConfig {
  try {
    return parseRemoteConfig(JSON.parse(raw) as unknown);
  } catch {
    return parseRemoteConfig(remoteConfigDefaults);
  }
}

export class FirebaseRemoteConfigProvider implements RemoteConfigProvider {
  private config: RemoteConfig = parseRemoteConfig(remoteConfigDefaults);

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
      await fetchAndActivate(remoteConfig);
      this.config = readStorefrontConfig(
        getValue(remoteConfig, FIREBASE_REMOTE_CONFIG_KEY).asString(),
      );
    } catch {
      this.config = parseRemoteConfig(remoteConfigDefaults);
    }

    return this.config;
  }
}
