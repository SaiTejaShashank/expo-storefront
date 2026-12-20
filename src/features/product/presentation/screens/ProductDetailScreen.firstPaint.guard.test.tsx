import { waitFor } from '@testing-library/react-native';

import { createContainer } from '@/app-di/container';

import type { Product } from '../../domain/models';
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
    setParams: jest.fn(),
  }),
  useNavigation: () => ({
    addListener: () => jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
}));

const preview = {
  id: 'tiger-tee-red',
  title: 'Tiger Medium Red',
  price: { amount: 250, currency: 'AED', compareAt: null },
  image: {
    base: '/images/tiger-tee-red',
    width: 1080,
    height: 1350,
    alt: 'Red graphic T-shirt, front view',
  },
};

describe('PDP first paint guard', () => {
  it('paints the skeleton before any network promise resolves', async () => {
    let resolveDetail: ((value: Product) => void) | undefined;
    const pending = new Promise<Product>((resolve) => {
      resolveDetail = resolve;
    });
    const view = await renderWithProviders(<ProductDetailScreen />, {
      container: createContainer({
        getFeaturedProduct: () => pending,
      }),
    });

    expect(view.getAllByLabelText('Loading').length).toBeGreaterThan(0);
    expect(view.queryByRole('button', { name: 'Size M' })).toBeNull();

    const featured = await createContainer().getFeaturedProduct();
    resolveDetail?.(featured);

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Size M' })).toBeTruthy();
    });
  });

  it('paints preview before any network promise resolves', async () => {
    let resolveDetail: ((value: Product) => void) | undefined;
    const pending = new Promise<Product>((resolve) => {
      resolveDetail = resolve;
    });
    const view = await renderWithProviders(
      <ProductDetailScreen productId="tiger-tee-red" preview={preview} />,
      {
        container: createContainer({
          getProductDetail: () => pending,
        }),
      },
    );

    expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    expect(view.getAllByText('AED 250').length).toBeGreaterThan(0);
    expect(view.queryByRole('button', { name: 'Size M' })).toBeNull();

    const featured = await createContainer().getFeaturedProduct();
    resolveDetail?.(featured);

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Size M' })).toBeTruthy();
    });
  });
});
