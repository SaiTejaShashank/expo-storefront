import { userEvent } from '@testing-library/react-native';

import { renderWithTheme } from '../test/renderWithTheme';
import { Button } from './Button';

describe('Button', () => {
  it('fires onPress from the primary state', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(<Button label="Add to bag" onPress={onPress} />);

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Add to bag' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire when disabled', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(<Button label="Add to bag" onPress={onPress} disabled />);

    expect(view.getByRole('button', { name: 'Add to bag' })).toHaveProp('accessibilityState', {
      disabled: true,
      busy: false,
    });

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Add to bag' }));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('exposes a busy loading state', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(<Button label="Add to bag" onPress={onPress} loading />);

    expect(view.getByRole('button', { name: 'Add to bag' })).toHaveProp('accessibilityState', {
      disabled: true,
      busy: true,
    });
  });
});
