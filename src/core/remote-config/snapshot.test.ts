import { clearAll, setJSON } from '@/core/storage/kv';

import { remoteConfigDefaults } from './defaults';
import {
  readRemoteConfigSnapshot,
  REMOTE_CONFIG_SNAPSHOT_KEY,
  writeRemoteConfigSnapshot,
} from './snapshot';

describe('remote config snapshot', () => {
  beforeEach(() => {
    clearAll();
  });

  it('returns undefined when nothing is stored', () => {
    expect(readRemoteConfigSnapshot()).toBeUndefined();
  });

  it('round-trips a parsed remote config', () => {
    const stored = {
      ...remoteConfigDefaults,
      features: {
        search: { ...remoteConfigDefaults.features.search, debounceMs: 50 },
      },
    };

    writeRemoteConfigSnapshot(stored);

    expect(readRemoteConfigSnapshot()?.features.search.debounceMs).toBe(50);
  });

  it('ignores an invalid stored payload', () => {
    setJSON(REMOTE_CONFIG_SNAPSHOT_KEY, { schemaVersion: 1 });

    expect(readRemoteConfigSnapshot()).toBeUndefined();
  });
});
