import { getJSON, setJSON } from '@/core/storage/kv';

import { parseRemoteConfig } from './parse';
import { remoteConfigSchema, type RemoteConfig } from './schema';

export const REMOTE_CONFIG_SNAPSHOT_KEY = 'remote-config:snapshot';

const SUPPORTED_SCHEMA_VERSION = 1;

export function readRemoteConfigSnapshot(): RemoteConfig | undefined {
  const stored = getJSON<unknown>(REMOTE_CONFIG_SNAPSHOT_KEY);

  if (stored === undefined) {
    return undefined;
  }

  const parsed = remoteConfigSchema.safeParse(stored);

  if (!parsed.success || parsed.data.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
    return undefined;
  }

  return parseRemoteConfig(parsed.data);
}

export function writeRemoteConfigSnapshot(config: RemoteConfig): void {
  setJSON(REMOTE_CONFIG_SNAPSHOT_KEY, config);
}
