import { userEvent, waitFor } from '@testing-library/react-native';

import { renderWithProviders } from '../test/renderWithProviders';
import { ProductGalleryScreen } from './ProductGalleryScreen';

const mockBack = jest.fn();

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: mockBack,
    canGoBack: () => true,
    replace: jest.fn(),
  }),
}));

describe('ProductGalleryScreen', () => {
  it('loads the product image and closes from the close control', async () => {
    const view = await renderWithProviders(<ProductGalleryScreen productId="tiger-tee-red" />);

    await waitFor(() => {
      expect(view.getByLabelText('Red graphic T-shirt, front view')).toBeTruthy();
    });

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Close' }));

    expect(mockBack).toHaveBeenCalledTimes(1);
  });
});
