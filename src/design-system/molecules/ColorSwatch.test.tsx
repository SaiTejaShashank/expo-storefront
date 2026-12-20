import { userEvent } from '@testing-library/react-native';

import { renderWithTheme } from '../test/renderWithTheme';
import { ColorSwatch } from './ColorSwatch';

describe('ColorSwatch', () => {
  it('includes the colour name in the label and reports presses', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(
      <ColorSwatch color="#1F1F1F" accessibilityLabel="Black" selected onPress={onPress} />,
    );

    expect(view.getByRole('radio', { name: 'Black' })).toHaveProp('accessibilityState', {
      selected: true,
      checked: true,
      disabled: false,
    });

    const user = userEvent.setup();
    await user.press(view.getByRole('radio', { name: 'Black' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
