import { userEvent, waitFor } from '@testing-library/react-native';

import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import { remoteConfigDefaults } from '@/core/remote-config/defaults';

import { renderWithProviders } from '../test/renderWithProviders';
import { ProductDetailScreen } from './ProductDetailScreen';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

const mockReplace = jest.fn();
const mockSetParams = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: mockReplace,
    setParams: mockSetParams,
  }),
  useNavigation: () => ({
    addListener: () => jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
}));

describe('ProductDetailScreen', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSetParams.mockClear();
  });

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

  it('follows a swapped remote config provider for sections and category order', async () => {
    const view = await renderWithProviders(<ProductDetailScreen />, {
      container: createContainer({
        remoteConfig: {
          getConfig: () => ({
            ...remoteConfigDefaults,
            navigation: {
              categories: {
                order: ['women', 'men', 'kids', 'ftw', 'accessories'],
                hidden: [],
              },
            },
            screens: {
              ...remoteConfigDefaults.screens,
              pdp: {
                sections: [
                  { id: 'summary', type: 'pdp.summary' },
                  { id: 'gallery', type: 'pdp.gallery' },
                ],
              },
            },
          }),
        },
      }),
    });

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });

    expect(view.queryByRole('button', { name: 'Size M' })).toBeNull();
    const tabs = view
      .getAllByRole('tab')
      .map((tab) => tab.props.accessibilityLabel ?? tab.props.children);
    expect(tabs[0]).toBe('WOMEN');
    expect(tabs[1]).toBe('MEN');
    expect(view.getByRole('tab', { name: 'WOMEN' })).toHaveProp('accessibilityState', {
      selected: true,
      disabled: false,
    });
    expect(view.getByRole('tab', { name: 'MEN' })).toHaveProp('accessibilityState', {
      selected: false,
      disabled: false,
    });
  });

  it('selects the first remote-config category when the shop opens', async () => {
    const view = await renderWithProviders(<ProductDetailScreen />, {
      container: createContainer({
        remoteConfig: {
          getConfig: () => ({
            ...remoteConfigDefaults,
            navigation: {
              categories: {
                order: ['accessories', 'women', 'men', 'kids', 'ftw'],
                hidden: [],
              },
            },
          }),
        },
      }),
    });

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });

    const tabs = view
      .getAllByRole('tab')
      .map((tab) => tab.props.accessibilityLabel ?? tab.props.children);
    expect(tabs[0]).toBe('ACCESSORIES');
    expect(view.getByRole('tab', { name: 'ACCESSORIES' })).toHaveProp('accessibilityState', {
      selected: true,
      disabled: false,
    });
    expect(view.getByRole('tab', { name: 'MEN' })).toHaveProp('accessibilityState', {
      selected: false,
      disabled: false,
    });
  });

  it('renders the sticky add-to-bag variant from a swapped config provider', async () => {
    const view = await renderWithProviders(<ProductDetailScreen />, {
      container: createContainer({
        remoteConfig: {
          getConfig: () => ({
            ...remoteConfigDefaults,
            experiments: {
              pdp_add_to_bag_cta: {
                enabled: true,
                salt: 'v1',
                variants: [
                  { id: 'inline', weight: 0 },
                  { id: 'sticky', weight: 100 },
                ],
                fallbackVariant: 'inline',
              },
            },
          }),
        },
      }),
    });

    await waitFor(() => {
      expect(view.getByTestId('add-to-bag-sticky')).toBeTruthy();
    });

    expect(view.queryByTestId('add-to-bag-inline')).toBeNull();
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

  it('refetches the featured product when a category tab is pressed', async () => {
    const base = createContainer();
    const getFeaturedProduct = jest.fn(base.getFeaturedProduct);
    const view = await renderWithProviders(<ProductDetailScreen />, {
      container: createContainer({ getFeaturedProduct }),
    });
    const user = userEvent.setup();

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });

    expect(getFeaturedProduct).toHaveBeenCalledTimes(1);

    await user.press(view.getByRole('tab', { name: 'WOMEN' }));

    await waitFor(() => {
      expect(getFeaturedProduct).toHaveBeenCalledTimes(2);
    });
    expect(mockSetParams).toHaveBeenCalledWith({ category: 'women' });
    expect(view.getByRole('tab', { name: 'WOMEN' })).toHaveProp('accessibilityState', {
      selected: true,
      disabled: false,
    });
  });

  it('opens the featured shop screen when a category tab is pressed on a nested product', async () => {
    const view = await renderWithProviders(<ProductDetailScreen productId="tiger-tee-black" />);
    const user = userEvent.setup();

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Black')).toBeTruthy();
    });

    await user.press(view.getByRole('tab', { name: 'WOMEN' }));

    expect(mockReplace).toHaveBeenCalledWith({ pathname: '/', params: { category: 'women' } });
  });
});
