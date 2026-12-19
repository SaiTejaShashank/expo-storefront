import { userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import { sizes } from '../tokens';
import { renderWithTheme } from '../test/renderWithTheme';
import { Pressable } from './Pressable';

describe('Pressable', () => {
  it('exposes the required role and label', async () => {
    const view = await renderWithTheme(
      <Pressable accessibilityRole="button" accessibilityLabel="Add to bag">
        <Text>Add to bag</Text>
      </Pressable>,
    );

    expect(view.getByRole('button', { name: 'Add to bag' })).toBeOnTheScreen();
  });

  it('fires onPress', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(
      <Pressable accessibilityRole="button" accessibilityLabel="Add to bag" onPress={onPress}>
        <Text>Add to bag</Text>
      </Pressable>,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Add to bag' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('passes selected and disabled accessibility state', async () => {
    const view = await renderWithTheme(
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="MEN"
        accessibilityState={{ selected: true }}
        disabled
      >
        <Text>MEN</Text>
      </Pressable>,
    );

    expect(view.getByRole('tab', { name: 'MEN' })).toHaveProp('accessibilityState', {
      selected: true,
      disabled: true,
    });
  });

  it('expands a small visual target to the 44 point hit area', async () => {
    const visualSize = sizes.swatch;
    const extra = (sizes.hitTarget - visualSize) / 2;
    const view = await renderWithTheme(
      <Pressable accessibilityRole="button" accessibilityLabel="Black" visualSize={visualSize}>
        <Text>Black</Text>
      </Pressable>,
    );

    expect(view.getByRole('button', { name: 'Black' })).toHaveProp('hitSlop', {
      top: extra,
      bottom: extra,
      left: extra,
      right: extra,
    });
  });
});
