import { act, renderHook, waitFor } from '@testing-library/react-native';

import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import { createStoreWrapper } from '@/core/store/testUtils';

import { resetMockKnob, setMockKnob } from '../../data/mock/mockDataSource';
import type { Product } from '../../domain/models';
import { useProductDetailViewModel } from './useProductDetailViewModel';

function wrapperFor(container = createContainer()) {
  return createStoreWrapper(container);
}

describe('useProductDetailViewModel', () => {
  afterEach(() => {
    resetMockKnob();
  });

  it('loads featured detail then similar after the transition', async () => {
    const { result } = await renderHook(() => useProductDetailViewModel({}), {
      wrapper: wrapperFor(),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    expect(result.current.state.product?.id).toBe('tiger-tee-red');
    expect(result.current.state.similar.status).toBe('idle');

    await act(async () => {
      result.current.actions.onTransitionEnd();
    });

    await waitFor(() => {
      expect(result.current.state.similar.status).toBe('content');
    });

    expect(result.current.state.similar.items).toHaveLength(4);
  });

  it('paints preview before detail resolves', async () => {
    let resolveDetail: ((value: Product) => void) | undefined;
    const container = createContainer({
      getFeaturedProduct: () =>
        new Promise<Product>((resolve) => {
          resolveDetail = resolve;
        }),
    });

    const preview = {
      id: 'tiger-tee-red',
      title: 'Tiger Medium Red',
      price: { amount: 250, currency: 'AED', compareAt: null },
      image: {
        base: '/images/tiger-tee-red',
        width: 1080,
        height: 1350,
        alt: 'Red graphic T-shirt, front view',
      },
    };

    const { result } = await renderHook(() => useProductDetailViewModel({ preview }), {
      wrapper: wrapperFor(container),
    });

    expect(result.current.state.status).toBe('preview');
    expect(result.current.state.preview?.title).toBe('Tiger Medium Red');

    const featured = await createContainer().getFeaturedProduct();
    resolveDetail?.(featured);

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });
  });

  it('shows notFound on a 404', async () => {
    const container = createContainer({
      getProductDetail: async () => {
        throw new AppError('notFound', 'Product not found');
      },
    });

    const { result } = await renderHook(() => useProductDetailViewModel({ productId: 'missing' }), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('notFound');
    });
  });

  it('retries after a detail error', async () => {
    let attempts = 0;
    const real = createContainer();
    const container = createContainer({
      getFeaturedProduct: async (query) => {
        attempts += 1;
        if (attempts === 1) {
          throw new AppError('server', 'fail');
        }
        return real.getFeaturedProduct(query);
      },
    });

    const { result } = await renderHook(() => useProductDetailViewModel({}), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });

    await act(async () => {
      result.current.actions.retry();
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });
  });

  it('hides the similar rail when the first page fails', async () => {
    const container = createContainer({
      getSimilarProducts: async () => {
        throw new AppError('server', 'similar failed');
      },
    });

    const { result } = await renderHook(() => useProductDetailViewModel({}), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    await act(async () => {
      result.current.actions.onTransitionEnd();
    });

    await waitFor(() => {
      expect(result.current.state.similar.status).toBe('hidden');
    });

    expect(result.current.state.status).toBe('content');
  });

  it('appends the next similar page', async () => {
    const { result } = await renderHook(() => useProductDetailViewModel({}), {
      wrapper: wrapperFor(),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    await act(async () => {
      result.current.actions.onTransitionEnd();
    });

    await waitFor(() => {
      expect(result.current.state.similar.status).toBe('content');
    });

    expect(result.current.state.similar.items).toHaveLength(4);
    expect(result.current.state.similar.hasMore).toBe(true);

    await act(async () => {
      result.current.actions.loadMoreSimilar();
    });

    await waitFor(() => {
      expect(result.current.state.similar.items.length).toBeGreaterThan(4);
    });

    expect(result.current.state.similar.items.map((item) => item.id)).toContain('tiger-tee-mint');
  });

  it('keeps similar items and marks a page error when a later page fails', async () => {
    setMockKnob({ similar: 'pageError' });

    const { result } = await renderHook(() => useProductDetailViewModel({}), {
      wrapper: wrapperFor(),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    await act(async () => {
      result.current.actions.onTransitionEnd();
    });

    await waitFor(() => {
      expect(result.current.state.similar.status).toBe('content');
    });

    const firstPageIds = result.current.state.similar.items.map((item) => item.id);

    await act(async () => {
      result.current.actions.loadMoreSimilar();
    });

    await waitFor(() => {
      expect(result.current.state.similar.status).toBe('pageError');
    });

    expect(result.current.state.similar.items.map((item) => item.id)).toEqual(firstPageIds);
    expect(result.current.state.status).toBe('content');
  });
});
