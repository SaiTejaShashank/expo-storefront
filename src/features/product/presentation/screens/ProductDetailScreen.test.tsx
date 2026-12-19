import { waitFor } from '@testing-library/react-native';

import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';

import { renderWithProviders } from '../test/renderWithProviders';
import { ProductDetailScreen } from './ProductDetailScreen';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
  useNavigation: () => ({
    addListener: () => jest.fn(),
  }),
}));

describe('ProductDetailScreen', () => {
  it('loads the featured product into content', async () => {
    const view = await renderWithProviders(<ProductDetailScreen />);

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });

    expect(view.getAllByText('AED 250').length).toBeGreaterThan(0);
    expect(view.getByRole('button', { name: 'Size M' })).toBeTruthy();
  });

  it('shows a retryable error when detail fails', async () => {
    const view = await renderWithProviders(<ProductDetailScreen />, {
      container: createContainer({
        getFeaturedProduct: async () => {
          throw new AppError('server', 'fail');
        },
      }),
    });

    await waitFor(() => {
      expect(view.getByText('Could not load this product')).toBeTruthy();
    });

    expect(view.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });

  it('shows not-found copy for a missing product', async () => {
    const view = await renderWithProviders(<ProductDetailScreen productId="missing" />, {
      container: createContainer({
        getProductDetail: async () => {
          throw new AppError('notFound', 'Product not found');
        },
      }),
    });

    await waitFor(() => {
      expect(view.getByText('Product no longer available')).toBeTruthy();
    });
  });
});
