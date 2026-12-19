import { waitFor } from '@testing-library/react-native';

import { renderWithProviders } from '@/features/product/presentation/test/renderWithProviders';

import { SearchScreen } from './SearchScreen';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

const mockSetParams = jest.fn();
const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();
const mockCanGoBack = jest.fn(() => true);

jest.mock('expo-router', () => ({
  useRouter: () => ({
    setParams: mockSetParams,
    push: mockPush,
    back: mockBack,
    replace: mockReplace,
    canGoBack: mockCanGoBack,
  }),
}));

describe('SearchScreen', () => {
  beforeEach(() => {
    mockSetParams.mockClear();
    mockPush.mockClear();
    mockBack.mockClear();
  });

  it('shows the idle hint when opened without a query', async () => {
    const view = await renderWithProviders(<SearchScreen />);

    expect(view.getByRole('search', { name: 'Search products' })).toBeTruthy();
    expect(view.getByText('Search for products by name or brand.')).toBeTruthy();
  });

  it('shows category results in the product grid', async () => {
    const view = await renderWithProviders(<SearchScreen category="men" />);

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });
});
