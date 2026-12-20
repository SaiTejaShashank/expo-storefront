import { waitFor } from '@testing-library/react-native';

import Index from '../app/(tabs)/index';
import { renderWithProviders } from '../src/features/product/presentation/test/renderWithProviders';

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

describe('Index', () => {
  it('opens the featured product detail screen', async () => {
    const view = await renderWithProviders(<Index />);

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });
});
