import { userEvent, waitFor } from '@testing-library/react-native';

import { createContainer } from '@/app-di/container';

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

  it('aborts the product request when the gallery unmounts', async () => {
    const getProductDetail = jest.fn(
      (_id: string, query?: { signal?: AbortSignal }) =>
        new Promise<never>(() => {
          query?.signal?.addEventListener('abort', () => undefined);
        }),
    );
    const view = await renderWithProviders(<ProductGalleryScreen productId="tiger-tee-red" />, {
      container: createContainer({ getProductDetail }),
    });

    expect(getProductDetail).toHaveBeenCalledWith(
      'tiger-tee-red',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );

    const signal = getProductDetail.mock.calls[0]?.[1]?.signal;
    await view.unmount();

    expect(signal?.aborted).toBe(true);
  });
});
