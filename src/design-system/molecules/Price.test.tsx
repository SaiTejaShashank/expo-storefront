import { renderWithTheme } from '../test/renderWithTheme';
import { Price } from './Price';

describe('Price', () => {
  it('announces the formatted price', async () => {
    const view = await renderWithTheme(<Price value="AED 250" accessibilityLabel="AED 250" />);

    expect(view.getByLabelText('AED 250')).toBeOnTheScreen();
    expect(view.getByText('AED 250')).toBeOnTheScreen();
  });

  it('dims the price while it is refreshing', async () => {
    const view = await renderWithTheme(
      <Price value="AED 250" accessibilityLabel="AED 250. Updating price" refreshing />,
    );

    expect(view.getByLabelText('AED 250. Updating price')).toHaveStyle({ opacity: 0.6 });
  });

  it('shows a struck compare-at price', async () => {
    const view = await renderWithTheme(
      <Price value="AED 210" compareAt="AED 260" accessibilityLabel="AED 210, was AED 260" />,
    );

    expect(view.getByLabelText('AED 210, was AED 260')).toBeOnTheScreen();
    expect(view.getByText('AED 260')).toHaveStyle({ textDecorationLine: 'line-through' });
  });
});
