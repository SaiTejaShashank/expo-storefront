import { userEvent } from '@testing-library/react-native';

import { renderWithProviders } from '../test/renderWithProviders';
import { PdpHeader } from './PdpHeader';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

const categories = [
  { id: 'men', label: 'MEN' },
  { id: 'women', label: 'WOMEN' },
];

describe('PdpHeader', () => {
  it('exposes logo, tabs and search with the planned actions', async () => {
    const onLogoPress = jest.fn();
    const onCategoryPress = jest.fn();
    const onSearchPress = jest.fn();
    const view = await renderWithProviders(
      <PdpHeader
        categories={categories}
        selectedCategoryId="men"
        bagCount={0}
        onLogoPress={onLogoPress}
        onCategoryPress={onCategoryPress}
        onSearchPress={onSearchPress}
      />,
    );

    expect(view.getByTestId('pdp-app-icon', { includeHiddenElements: true })).toBeTruthy();

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Home' }));
    await user.press(view.getByRole('tab', { name: 'WOMEN' }));
    await user.press(view.getByRole('search', { name: 'Search products' }));

    expect(onLogoPress).toHaveBeenCalledTimes(1);
    expect(onCategoryPress).toHaveBeenCalledWith('women');
    expect(onSearchPress).toHaveBeenCalledTimes(1);
  });
});
