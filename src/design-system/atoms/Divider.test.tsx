import { sizes } from '../tokens';
import { renderWithTheme } from '../test/renderWithTheme';
import { Divider } from './Divider';

describe('Divider', () => {
  it('renders a hairline using the divider size token', async () => {
    const view = await renderWithTheme(<Divider accessibilityLabel="Section divider" />);

    expect(view.getByLabelText('Section divider')).toHaveStyle({ height: sizes.divider });
  });
});
