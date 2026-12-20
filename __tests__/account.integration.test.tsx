import { act, userEvent, waitFor } from '@testing-library/react-native';

import { createContainer } from '../src/app-di/container';
import { remoteConfigDefaults } from '../src/core/remote-config/defaults';
import {
  resetAccountMockKnob,
  setAccountMockKnob,
} from '../src/features/account/data/mock/mockDataSource';
import { AccountScreen } from '../src/features/account/presentation/screens/AccountScreen';
import { renderWithProviders } from '../src/features/product/presentation/test/renderWithProviders';
import { renderApp } from '../src/features/product/presentation/test/renderApp';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

jest.mock('expo-updates', () => ({
  isEnabled: false,
  isEmbeddedLaunch: true,
  updateId: null,
  channel: null,
}));

async function flushTimers(ms = 100) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('account integration', () => {
  afterEach(() => {
    resetAccountMockKnob();
    jest.useRealTimers();
  });

  it('loads the profile on the account route', async () => {
    const view = await renderApp('/account');

    await waitFor(() => {
      expect(view.getByText('Rick Sanchez')).toBeTruthy();
    });

    expect(view.getPathname()).toBe('/account');
    expect(view.getByLabelText('Profile photo of Rick Sanchez')).toBeTruthy();
    expect(view.getByLabelText('Status Alive')).toBeTruthy();
    expect(view.getByLabelText('Gender, Male')).toBeTruthy();
  });

  it('retries after an error', async () => {
    setAccountMockKnob({ profile: 'error' });
    const view = await renderApp('/account');
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    await waitFor(() => {
      expect(view.getByText('Could not load this profile')).toBeTruthy();
    });

    setAccountMockKnob({ profile: 'ok' });
    await user.press(view.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(view.getByText('Rick Sanchez')).toBeTruthy();
    });
  });

  it('hides a section when remote config disables it', async () => {
    const view = await renderWithProviders(<AccountScreen />, {
      container: createContainer({
        remoteConfig: {
          getConfig: () => ({
            ...remoteConfigDefaults,
            screens: {
              ...remoteConfigDefaults.screens,
              account: {
                profileId: 1,
                sections: [
                  { id: 'profile', type: 'account.profile' },
                  { id: 'details', type: 'account.details', enabled: false },
                  { id: 'appInfo', type: 'account.appInfo' },
                ],
              },
            },
          }),
        },
      }),
    });

    await waitFor(() => {
      expect(view.getByText('Rick Sanchez')).toBeTruthy();
    });

    expect(view.queryByText('Details')).toBeNull();
    expect(view.getByText('App info')).toBeTruthy();
  });

  it('shows cached profile content while a refresh is in flight', async () => {
    const first = await renderApp('/account');

    await waitFor(() => {
      expect(first.getByText('Rick Sanchez')).toBeTruthy();
    });

    setAccountMockKnob({ latencyMs: 40 });
    const view = await renderApp('/account');

    expect(view.getByRole('header', { name: 'My account' })).toBeTruthy();
    expect(view.getByText('Rick Sanchez')).toBeTruthy();

    await flushTimers(50);
  });

  it('shows the skeleton first on the lazy account route', async () => {
    setAccountMockKnob({ latencyMs: 40 });
    const view = await renderApp('/account');

    expect(view.getByRole('header', { name: 'My account' })).toBeTruthy();
    expect(view.getAllByLabelText('Loading').length).toBeGreaterThan(0);
    expect(view.queryByText('Rick Sanchez')).toBeNull();

    await flushTimers(50);

    await waitFor(() => {
      expect(view.getByText('Rick Sanchez')).toBeTruthy();
    });
  });
});
