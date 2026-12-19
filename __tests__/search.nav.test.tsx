import { userEvent, waitFor } from '@testing-library/react-native';

import { rewriteProductDeepLink } from '../src/core/linking/rewriteProductDeepLink';
import { renderApp } from '../src/features/product/presentation/test/renderApp';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

describe('search navigation', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('opens search from the PDP search bar', async () => {
    const view = await renderApp('/');
    const user = userEvent.setup();

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });

    await user.press(view.getByRole('search', { name: 'Search products' }));

    await waitFor(() => {
      expect(view.getPathname()).toBe('/search');
      expect(view.getByRole('search', { name: 'Search products' })).toBeTruthy();
    });
  });

  it('opens search scoped to a category tab', async () => {
    const view = await renderApp('/');
    const user = userEvent.setup();

    await waitFor(() => {
      expect(view.getByRole('tab', { name: 'WOMEN' })).toBeTruthy();
    });

    await user.press(view.getByRole('tab', { name: 'WOMEN' }));

    await waitFor(() => {
      expect(view.getPathname()).toBe('/search');
      expect(view.getByText('Floral Wrap Dress')).toBeTruthy();
    });
  });

  it('opens a search deep link with a query', async () => {
    const view = await renderApp(rewriteProductDeepLink('storefront://search?q=tiger'));

    await waitFor(() => {
      expect(view.getPathname()).toBe('/search');
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });
});
