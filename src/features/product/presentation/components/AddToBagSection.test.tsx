import { act, userEvent, waitFor } from '@testing-library/react-native';

import { motion } from '@ds';

import { renderWithProviders } from '../test/renderWithProviders';
import { AddToBagSection } from './AddToBagSection';

describe('AddToBagSection', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('stays enabled and asks for a size in green copy', async () => {
    const onPress = jest.fn();
    const view = await renderWithProviders(
      <AddToBagSection disabled={false} toast="Please select size" onPress={onPress} />,
    );

    expect(view.getByText('Please select size')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Add to bag (updated via OTA)' })).toHaveProp(
      'accessibilityState',
      {
        disabled: false,
      },
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Add to bag (updated via OTA)' }));

    expect(onPress).toHaveBeenCalledTimes(1);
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
    await user.press(view.getByRole('button', { name: 'Add to bag (updated via OTA)' }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(view.getByText('Added to bag')).toBeTruthy();
  });

  it('shows remove from cart when the selected size is already in the bag', async () => {
    const view = await renderWithProviders(
      <AddToBagSection disabled={false} inBag toast={null} onPress={jest.fn()} />,
    );

    expect(view.getByRole('button', { name: 'Remove from cart' })).toBeTruthy();
  });

  it('dismisses the toast after it animates away', async () => {
    jest.useFakeTimers();
    const onToastDismiss = jest.fn();
    const view = await renderWithProviders(
      <AddToBagSection
        disabled={false}
        toast="Added to bag"
        onToastDismiss={onToastDismiss}
        onPress={jest.fn()}
      />,
    );

    expect(view.getByText('Added to bag')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(motion.toastInMs + motion.toastHoldMs + motion.toastOutMs + 50);
    });

    await waitFor(() => {
      expect(onToastDismiss).toHaveBeenCalledTimes(1);
    });
    expect(view.queryByText('Added to bag')).toBeNull();
  });
});
