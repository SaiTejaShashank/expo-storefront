import { act, renderHook, waitFor } from '@testing-library/react-native';

import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import { remoteConfigDefaults } from '@/core/remote-config/defaults';
import type { RemoteConfig } from '@/core/remote-config/schema';
import { createStoreWrapper } from '@/core/store/testUtils';

import { useAccountViewModel } from './useAccountViewModel';

function wrapperFor(container = createContainer()) {
  return createStoreWrapper(container);
}

function configWith(account: RemoteConfig['screens']['account']): RemoteConfig {
  return {
    ...remoteConfigDefaults,
    screens: {
      ...remoteConfigDefaults.screens,
      account,
    },
  };
}

describe('useAccountViewModel', () => {
  it('loads the profile for the configured id', async () => {
    const { result } = await renderHook(() => useAccountViewModel(), {
      wrapper: wrapperFor(),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    expect(result.current.state.profile).toMatchObject({
      id: 1,
      name: 'Rick Sanchez',
    });
    expect(result.current.state.sections.map((section) => section.type)).toEqual([
      'account.profile',
      'account.details',
      'account.preferences',
      'account.appInfo',
    ]);
  });

  it('loads a different character when profileId changes in config', async () => {
    const container = createContainer({
      remoteConfig: {
        getConfig: () =>
          configWith({
            profileId: 2,
            sections: remoteConfigDefaults.screens.account.sections,
          }),
      },
    });

    const { result } = await renderHook(() => useAccountViewModel(), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    expect(result.current.state.profileId).toBe(2);
    expect(result.current.state.profile?.name).toBe('Morty Smith');
  });

  it('shows notFound when the character id is missing', async () => {
    const container = createContainer({
      getCurrentUserProfile: async () => {
        throw new AppError('notFound', 'Character not found');
      },
    });

    const { result } = await renderHook(() => useAccountViewModel(), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('notFound');
    });
  });

  it('retries after an error', async () => {
    let attempts = 0;
    const real = createContainer();
    const container = createContainer({
      getCurrentUserProfile: async (id, query) => {
        attempts += 1;
        if (attempts === 1) {
          throw new AppError('server', 'fail');
        }
        return real.getCurrentUserProfile(id, query);
      },
    });

    const { result } = await renderHook(() => useAccountViewModel(), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });

    await act(async () => {
      result.current.actions.retry();
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });
  });

  it('hides a section when config disables it', async () => {
    const container = createContainer({
      remoteConfig: {
        getConfig: () =>
          configWith({
            profileId: 1,
            sections: [
              { id: 'profile', type: 'account.profile' },
              { id: 'details', type: 'account.details', enabled: false },
              { id: 'appInfo', type: 'account.appInfo' },
            ],
          }),
      },
    });

    const { result } = await renderHook(() => useAccountViewModel(), {
      wrapper: wrapperFor(container),
    });

    expect(result.current.state.sections.map((section) => section.type)).toEqual([
      'account.profile',
      'account.appInfo',
    ]);
  });
});
