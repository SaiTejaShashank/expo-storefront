import { userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { renderWithTheme } from '../test/renderWithTheme';
import { EmptyState, ErrorState, InlineError } from './StateView';

describe('StateView', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('announces an error and retries', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation();
    const onRetry = jest.fn();
    const view = await renderWithTheme(
      <ErrorState
        title="Something went wrong"
        message="Please try again"
        retryLabel="Retry"
        onRetry={onRetry}
      />,
    );

    expect(announce).toHaveBeenCalledWith('Something went wrong. Please try again');

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('announces an empty state', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation();
    const view = await renderWithTheme(
      <EmptyState title="No products found" message="Try another search" />,
    );

    expect(view.getByRole('header', { name: 'No products found' })).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledWith('No products found. Try another search');
  });

  it('retries from an inline error', async () => {
    const onRetry = jest.fn();
    const view = await renderWithTheme(
      <InlineError message="Could not load more" retryLabel="Retry" onRetry={onRetry} />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
