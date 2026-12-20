import { remoteConfigDefaults } from './defaults';
import { parseRemoteConfig } from './parse';
import type { RemoteConfig } from './schema';

export type RemoteConfigProvider = {
  getConfig(): RemoteConfig;
  hydrate?(): Promise<RemoteConfig>;
};

export class LocalDefaultsProvider implements RemoteConfigProvider {
  getConfig(): RemoteConfig {
    return parseRemoteConfig(remoteConfigDefaults);
  }
}
