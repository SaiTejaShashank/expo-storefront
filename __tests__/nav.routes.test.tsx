import { waitFor } from '@testing-library/react-native';

import { rewriteProductDeepLink } from '../src/core/linking/rewriteProductDeepLink';
import { renderApp } from '../src/features/product/presentation/test/renderApp';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

describe('app routes', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('opens the featured product at /', async () => {
    const view = await renderApp('/');

    expect(view.getPathname()).toBe('/');

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });

  it('opens /product/[id] for a product deep link path', async () => {
    const view = await renderApp('/product/tiger-tee-red');

    expect(view.getPathname()).toBe('/product/tiger-tee-red');

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });

    expect(view.getByLabelText('Shop')).toBeTruthy();
    expect(view.getByLabelText('Account')).toBeTruthy();
  });

  it('opens storefront://product/<id>', async () => {
    const view = await renderApp(rewriteProductDeepLink('storefront://product/tiger-tee-red'));

    expect(view.getPathname()).toBe('/product/tiger-tee-red');

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });

  it('opens the gallery route', async () => {
    const view = await renderApp('/product/tiger-tee-red/gallery');

    expect(view.getPathname()).toBe('/product/tiger-tee-red/gallery');

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Close' })).toBeTruthy();
    });
  });

  it('renders not-found for an unknown path', async () => {
    const view = await renderApp('/missing-route');

    await waitFor(() => {
      expect(view.getByText('Page not found')).toBeTruthy();
    });
  });
});
