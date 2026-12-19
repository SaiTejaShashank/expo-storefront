import { act, userEvent, waitFor } from '@testing-library/react-native';

import {
  resetSearchMockKnob,
  setSearchMockKnob,
} from '../src/features/search/data/mock/mockDataSource';
import { renderApp } from '../src/features/product/presentation/test/renderApp';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

describe('search integration', () => {
  afterEach(() => {
    resetSearchMockKnob();
    jest.useRealTimers();
  });

  it('debounces typing, shows title rows, and keeps titles after submit', async () => {
    jest.useFakeTimers();
    const view = await renderApp('/search');
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    await user.type(view.getByRole('search', { name: 'Search products' }), 'shoe');

    expect(view.queryByText('Chunky Running Shoe')).toBeNull();

    await act(async () => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Chunky Running Shoe' })).toBeTruthy();
    });

    await user.press(view.getByRole('button', { name: 'Search' }));

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Chunky Running Shoe' })).toBeTruthy();
    });
  });

  it('shows the empty state for a query with no matches', async () => {
    const view = await renderApp('/search?q=zzzz-no-match');

    await waitFor(() => {
      expect(view.getByText('No results for “zzzz-no-match”')).toBeTruthy();
    });
  });

  it('retries after a search error', async () => {
    setSearchMockKnob({ search: 'error' });
    const view = await renderApp('/search?q=tiger');
    const user = userEvent.setup();

    await waitFor(() => {
      expect(view.getByText('Could not load search results')).toBeTruthy();
    });

    setSearchMockKnob({ search: 'ok' });
    await user.press(view.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Tiger Medium Red' })).toBeTruthy();
    });
  });

  it('loads the next page of title results', async () => {
    const view = await renderApp('/search?q=nova');

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Tiger Medium Red' })).toBeTruthy();
      expect(view.getByRole('button', { name: 'Chain Link Bracelet' })).toBeTruthy();
    });
  });

  it('opens PDP when a title row is pressed', async () => {
    const view = await renderApp('/search?q=tiger');
    const user = userEvent.setup();

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Tiger Medium Red' })).toBeTruthy();
    });

    await user.press(view.getByRole('button', { name: 'Tiger Medium Red' }));

    await waitFor(() => {
      expect(view.getPathname()).toBe('/product/tiger-tee-red');
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });
});
