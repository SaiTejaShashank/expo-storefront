import { createContainer } from '@/app-di/container';
import { createAppStore } from '@/core/store/store';

import { remoteConfigDefaults } from './defaults';
import { selectRemoteConfig, selectSearchFeatureConfig } from './selectors';

describe('remote config slice', () => {
  it('hydrates bundled defaults at store creation', () => {
    const store = createAppStore(createContainer());

    expect(selectRemoteConfig(store.getState())).toEqual(remoteConfigDefaults);
    expect(selectSearchFeatureConfig(store.getState()).debounceMs).toBe(300);
  });

  it('reads config from the container provider once', () => {
    const store = createAppStore(
      createContainer({
        remoteConfig: {
          getConfig: () => ({
            ...remoteConfigDefaults,
            features: {
              search: { ...remoteConfigDefaults.features.search, debounceMs: 50 },
            },
          }),
        },
      }),
    );

    expect(selectSearchFeatureConfig(store.getState()).debounceMs).toBe(50);
  });
});
