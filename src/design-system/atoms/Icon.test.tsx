import { renderWithTheme } from '../test/renderWithTheme';
import { Icon } from './Icon';

describe('Icon', () => {
  it('exposes a labelled icon as an image', async () => {
    const view = await renderWithTheme(<Icon name="search" accessibilityLabel="Search products" />);

    expect(view.getByRole('image', { name: 'Search products' })).toBeOnTheScreen();
  });

  it('hides decorative icons from the accessibility tree', async () => {
    const view = await renderWithTheme(<Icon name="expand-outline" />);

    expect(view.queryByRole('image')).toBeNull();
  });
});
