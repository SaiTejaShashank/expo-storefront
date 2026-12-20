import { act, userEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { resetMockKnob, setMockKnob } from '../src/features/product/data/mock/mockDataSource';
import { renderApp } from '../src/features/product/presentation/test/renderApp';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

const previewUrl =
  '/product/tiger-tee-black?previewTitle=Tiger%20Medium%20Black&previewPrice=250&previewCurrency=AED&previewImage=%2Fimages%2Ftiger-tee-black&previewAlt=Black%20graphic%20T-shirt%2C%20front%20view';

async function flushTimers(ms = 100) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('PDP integration', () => {
  afterEach(() => {
    resetMockKnob();
    jest.useRealTimers();
  });

  it('moves from loading to content', async () => {
    setMockKnob({ latencyMs: 40 });
    const view = await renderApp('/');

    expect(view.getAllByLabelText('Loading').length).toBeGreaterThan(0);

    await flushTimers(50);

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });

  it('paints preview title and price before detail resolves', async () => {
    setMockKnob({ latencyMs: 80 });
    const view = await renderApp(previewUrl);

    expect(view.getByText('Tiger Medium Black')).toBeTruthy();
    expect(view.getAllByText('AED 250').length).toBeGreaterThan(0);
    expect(view.queryByRole('radio', { name: 'Size M' })).toBeNull();

    await flushTimers(100);

    await waitFor(() => {
      expect(view.getByRole('radio', { name: 'Size M' })).toBeTruthy();
    });
  });

  it('ignores an out-of-stock size and asks for a size', async () => {
    const view = await renderApp('/');
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    await waitFor(() => {
      expect(view.getByRole('radio', { name: 'Size XL, out of stock' })).toBeTruthy();
    });

    await user.press(view.getByRole('radio', { name: 'Size XL, out of stock' }));

    expect(view.getByRole('button', { name: 'Add to bag (Changed via OTA)' })).toHaveProp(
      'accessibilityState',
      {
        disabled: false,
      },
    );
    expect(view.queryByText('Please select size')).toBeNull();
    expect(view.getByRole('radio', { name: 'Size XL, out of stock' })).toHaveProp(
      'accessibilityState',
      {
        selected: false,
        checked: false,
        disabled: true,
      },
    );
  });

  it('adds to the local bag after a size is selected', async () => {
    const view = await renderApp('/');
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    await waitFor(() => {
      expect(view.getByRole('radio', { name: 'Size M' })).toBeTruthy();
    });

    expect(view.getByRole('button', { name: 'Add to bag (Changed via OTA)' })).toHaveProp(
      'accessibilityState',
      {
        disabled: false,
      },
    );
    expect(view.queryByText('Please select size')).toBeNull();

    await user.press(view.getByRole('button', { name: 'Add to bag (Changed via OTA)' }));
    expect(view.getByText('Please select size')).toBeTruthy();

    await user.press(view.getByRole('radio', { name: 'Size M' }));
    await user.press(view.getByRole('button', { name: 'Add to bag (Changed via OTA)' }));

    expect(view.getByText('Added to bag')).toBeTruthy();
    expect(view.getByLabelText('Cart, 1 items')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Remove from cart' })).toBeTruthy();

    await user.press(view.getByRole('button', { name: 'Remove from cart' }));

    expect(view.getByText('Removed from cart')).toBeTruthy();
    expect(view.getByLabelText('Cart, 0 items')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Add to bag (Changed via OTA)' })).toBeTruthy();
  });

  it('retries detail after an error', async () => {
    setMockKnob({ detail: 'error' });
    const view = await renderApp('/');
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    await waitFor(() => {
      expect(view.getByText('Could not load this product')).toBeTruthy();
    });

    setMockKnob({ detail: 'ok' });
    await user.press(view.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });

  it('shows 404 copy when the product is missing', async () => {
    const view = await renderApp('/product/missing-product');

    await waitFor(() => {
      expect(view.getByText('Product no longer available')).toBeTruthy();
    });
  });

  it('pushes from one PDP to another similar product', async () => {
    const view = await renderApp('/product/tiger-tee-red');
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    await waitFor(() => {
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });

    await flushTimers();

    await waitFor(() => {
      expect(view.getByRole('button', { name: 'Tiger Medium Black, AED 250' })).toBeTruthy();
    });

    await user.press(view.getByRole('button', { name: 'Tiger Medium Black, AED 250' }));

    await waitFor(() => {
      expect(view.getPathname()).toBe('/product/tiger-tee-black');
      expect(view.getByText('Tiger Medium Black')).toBeTruthy();
    });
  });

  it('pushes a colour sibling so back returns to the previous PDP', async () => {
    const view = await renderApp('/');
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    await waitFor(() => {
      expect(view.getByRole('radio', { name: 'Colour Black' })).toBeTruthy();
    });

    await user.press(view.getByRole('radio', { name: 'Colour Black' }));

    await waitFor(() => {
      expect(view.getPathname()).toBe('/product/tiger-tee-black');
      expect(view.getByText('Tiger Medium Black')).toBeTruthy();
    });

    await act(async () => {
      router.back();
    });

    await waitFor(() => {
      expect(view.getPathname()).toBe('/');
      expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    });
  });
});
