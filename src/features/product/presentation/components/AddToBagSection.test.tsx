import { userEvent } from '@testing-library/react-native';

import { renderWithProviders } from '../test/renderWithProviders';
import { AddToBagSection } from './AddToBagSection';

describe('AddToBagSection', () => {
  it('stays disabled until a size is selected', async () => {
    const onPress = jest.fn();
    const view = await renderWithProviders(
      <AddToBagSection disabled hint="Select a size" toast={null} onPress={onPress} />,
    );

    expect(view.getByText('Select a size')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Add to bag now' })).toHaveProp('accessibilityState', {
      disabled: true,
    });

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Add to bag now' }));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders the sticky variant', async () => {
    const view = await renderWithProviders(
      <AddToBagSection disabled={false} toast={null} onPress={jest.fn()} variant="sticky" />,
    );

    expect(view.getByTestId('add-to-bag-sticky')).toBeTruthy();
  });

  it('adds to the local bag and shows the toast', async () => {
    const onPress = jest.fn();
    const view = await renderWithProviders(
      <AddToBagSection disabled={false} toast="Added to bag" onPress={onPress} />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Add to bag now' }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(view.getByText('Added to bag')).toBeTruthy();
  });

  it('shows remove from cart when the selected size is already in the bag', async () => {
    const view = await renderWithProviders(
      <AddToBagSection disabled={false} inBag toast={null} onPress={jest.fn()} />,
    );

    expect(view.getByRole('button', { name: 'Remove from cart' })).toBeTruthy();
  });
});
