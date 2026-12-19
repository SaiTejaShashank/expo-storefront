import { userEvent } from '@testing-library/react-native';

import { renderWithTheme } from '../test/renderWithTheme';
import { SearchBarButton } from './SearchBarButton';

describe('SearchBarButton', () => {
  it('exposes a search control and fires onPress', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(
      <SearchBarButton
        placeholder="Search"
        accessibilityLabel="Search products"
        onPress={onPress}
      />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('search', { name: 'Search products' }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(view.getByText('Search')).toBeOnTheScreen();
  });
});
