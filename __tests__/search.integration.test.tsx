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

  it('debounces typing, shows suggestions, then results after submit', async () => {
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
      expect(view.getByRole('button', { name: 'Chunky Running Shoe, AED 380' })).toBeTruthy();
    });
  });

  it('shows category results from a tab deep link', async () => {
    const view = await renderApp('/search?category=women');

    await waitFor(() => {
      expect(view.getByRole('tab', { name: 'WOMEN' })).toHaveProp('accessibilityState', {
        selected: true,
        disabled: false,
      });
      expect(view.getByText('Floral Wrap Dress')).toBeTruthy();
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
    const view = await renderApp('/search?category=men');
    const user = userEvent.setup();

    await waitFor(() => {
      expect(view.getByText('Could not load search results')).toBeTruthy();
    });

    setSearchMockKnob({ search: 'ok' });
    await user.press(view.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });

  it('loads the next page of results', async () => {
    const view = await renderApp('/search?q=nova');

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
      expect(view.getAllByRole('button', { name: /AED/ })).toHaveLength(30);
      expect(view.getByText('Chain Link Bracelet')).toBeTruthy();
    });
  });

  it('opens PDP when a result is pressed', async () => {
    const view = await renderApp('/search?q=tiger');
    const user = userEvent.setup();

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Tiger Medium Red, AED 250' })).toBeTruthy();
    });

    await user.press(view.getByRole('button', { name: 'Tiger Medium Red, AED 250' }));

    await waitFor(() => {
      expect(view.getPathname()).toBe('/product/tiger-tee-red');
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });
});
