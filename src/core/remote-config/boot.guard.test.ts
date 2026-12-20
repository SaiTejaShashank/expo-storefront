import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { createContainer } from '@/app-di/container';
import { createAppStore } from '@/core/store/store';

import { remoteConfigDefaults } from './defaults';
import { selectRemoteConfig } from './selectors';

const storeSource = readFileSync(join(__dirname, '../store/store.ts'), 'utf8');
const layoutSource = readFileSync(join(__dirname, '../../../app/_layout.tsx'), 'utf8');

describe('remote config boot guard', () => {
  it('hydrates config during store creation without awaiting', () => {
    const getConfig = jest.fn(() => remoteConfigDefaults);
    const store = createAppStore(
      createContainer({
        remoteConfig: { getConfig },
      }),
    );

    expect(getConfig).toHaveBeenCalledTimes(1);
    expect(selectRemoteConfig(store.getState()).schemaVersion).toBe(1);
  });

  it('keeps the boot path free of await around remote config', () => {
    expect(storeSource).toContain('config: extra.remoteConfig.getConfig()');
    expect(storeSource).not.toMatch(/await\s+extra\.remoteConfig/);
    expect(layoutSource).not.toMatch(/await\s+.*remoteConfig/);
    expect(layoutSource).not.toMatch(/remoteConfig[\s\S]*await/);
    expect(layoutSource).toContain('void hydrate().catch(() => undefined)');
    expect(layoutSource).not.toContain('hydrateRemoteConfig');
  });
});
