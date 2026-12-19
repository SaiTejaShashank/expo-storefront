import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { ContainerProvider } from '@/app-di/ContainerProvider';
import { createContainer } from '@/app-di/container';
import { remoteConfigDefaults } from '@/core/remote-config/defaults';
import { createAppStore } from '@/core/store/store';

import { resetExperimentExposure } from './exposure';
import { useExperiment } from './useExperiment';

function wrapperFor(container = createContainer()) {
  const store = createAppStore(container);

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <ContainerProvider container={container}>{children}</ContainerProvider>
      </Provider>
    );
  };
}

describe('useExperiment', () => {
  afterEach(() => {
    resetExperimentExposure();
  });

  it('returns the fallback variant when the experiment is disabled', async () => {
    const container = createContainer({
      remoteConfig: {
        getConfig: () => ({
          ...remoteConfigDefaults,
          experiments: {
            pdp_add_to_bag_cta: {
              enabled: false,
              salt: 'v1',
              variants: [
                { id: 'inline', weight: 50 },
                { id: 'sticky', weight: 50 },
              ],
              fallbackVariant: 'inline',
            },
          },
        }),
      },
    });

    const { result } = await renderHook(() => useExperiment('pdp_add_to_bag_cta'), {
      wrapper: wrapperFor(container),
    });

    expect(result.current.variant).toBe('inline');
  });

  it('logs exposure once per session', async () => {
    const track = jest.fn();
    const container = createContainer({
      analytics: { track },
    });
    const wrapper = wrapperFor(container);

    const first = await renderHook(() => useExperiment('pdp_add_to_bag_cta'), { wrapper });
    const second = await renderHook(() => useExperiment('pdp_add_to_bag_cta'), { wrapper });

    await waitFor(() => {
      expect(track).toHaveBeenCalledTimes(1);
    });

    expect(first.result.current.variant).toBe(second.result.current.variant);
    expect(track).toHaveBeenCalledWith({
      name: 'experiment_exposure',
      experimentKey: 'pdp_add_to_bag_cta',
      variant: first.result.current.variant,
    });
  });
});
