import { waitFor } from '@testing-library/react-native';

import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import { renderWithProviders } from '@/features/product/presentation/test/renderWithProviders';

import { AccountScreen } from './AccountScreen';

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

describe('AccountScreen', () => {
  it('loads the profile into content', async () => {
    const view = await renderWithProviders(<AccountScreen />);

    await waitFor(() => {
      expect(view.getByText('Rick Sanchez')).toBeTruthy();
    });

    expect(view.getByLabelText('Status Alive')).toBeTruthy();
    expect(view.getByText('Details')).toBeTruthy();
    expect(view.getByText('Preferences')).toBeTruthy();
    expect(view.getByText('App info')).toBeTruthy();
  });

  it('shows a retryable error when the profile fails', async () => {
    const view = await renderWithProviders(<AccountScreen />, {
      container: createContainer({
        getCurrentUserProfile: async () => {
          throw new AppError('server', 'fail');
        },
      }),
    });

    await waitFor(() => {
      expect(view.getByText('Could not load this profile')).toBeTruthy();
    });

    expect(view.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });
});
