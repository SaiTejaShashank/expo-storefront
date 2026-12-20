import { userEvent } from '@testing-library/react-native';

import { renderWithTheme } from '../test/renderWithTheme';
import { SizeOption } from './SizeOption';

describe('SizeOption', () => {
  it('selects an in-stock size', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(
      <SizeOption label="M" accessibilityLabel="Size M" selected onPress={onPress} />,
    );

    expect(view.getByRole('radio', { name: 'Size M' })).toHaveProp('accessibilityState', {
      selected: true,
      checked: true,
      disabled: false,
    });

    const user = userEvent.setup();
    await user.press(view.getByRole('radio', { name: 'Size M' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('announces an out-of-stock size and does not fire onPress', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(
      <SizeOption
        label="XL"
        accessibilityLabel="Size XL, out of stock"
        disabled
        onPress={onPress}
      />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('radio', { name: 'Size XL, out of stock' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(view.getByText('XL')).toHaveStyle({ textDecorationLine: 'line-through' });
  });
});
