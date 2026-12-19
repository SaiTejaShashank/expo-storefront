import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import { createAppStore } from '@/core/store/store';

import type { Product } from '../domain/models';
import { fetchProductDetail, fetchSimilarProducts } from './productThunks';

describe('product thunks', () => {
  it('ignores a stale detail fulfilment', async () => {
    const real = createContainer();
    const featured = await real.getFeaturedProduct();
    const other = await real.getProductDetail('tiger-tee-black');
    let resolveFirst: ((product: Product) => void) | undefined;
    let calls = 0;

    const store = createAppStore(
      createContainer({
        getFeaturedProduct: () => {
          calls += 1;

          if (calls === 1) {
            return new Promise<Product>((resolve) => {
              resolveFirst = resolve;
            });
          }

          return Promise.resolve(other);
        },
      }),
    );

    const first = store.dispatch(fetchProductDetail({}));
    await store.dispatch(fetchProductDetail({}));

    expect(store.getState().product.detailStatus.featured?.productId).toBe('tiger-tee-black');

    resolveFirst?.(featured);
    await first;

    expect(store.getState().product.detailStatus.featured?.productId).toBe('tiger-tee-black');
    expect(store.getState().product.entities['tiger-tee-black']?.id).toBe('tiger-tee-black');
  });

  it('paints cached detail immediately and flags the price as refreshing', async () => {
    const real = createContainer();
    const featured = await real.getFeaturedProduct();
    let resolveRefresh: ((product: Product) => void) | undefined;

    const store = createAppStore(
      createContainer({
        peekProductDetail: () => featured,
        getFeaturedProduct: () =>
          new Promise<Product>((resolve) => {
            resolveRefresh = resolve;
          }),
      }),
    );

    const request = store.dispatch(fetchProductDetail({}));

    expect(store.getState().product.detailStatus.featured?.status).toBe('content');
    expect(store.getState().product.detailStatus.featured?.priceRefreshing).toBe(true);
    expect(store.getState().product.entities[featured.id]?.id).toBe(featured.id);

    resolveRefresh?.({ ...featured, price: { ...featured.price, amount: 199 } });
    await request;

    expect(store.getState().product.detailStatus.featured?.priceRefreshing).toBe(false);
    expect(store.getState().product.entities[featured.id]?.price.amount).toBe(199);
  });

  it('does not set a detail error when the request is aborted', async () => {
    const store = createAppStore(
      createContainer({
        getFeaturedProduct: ({ signal } = {}) =>
          new Promise<Product>((_, reject) => {
            signal?.addEventListener('abort', () => {
              reject(new AppError('cancelled', 'Request cancelled'));
            });
          }),
      }),
    );

    const request = store.dispatch(fetchProductDetail({}));
    request.abort();
    await request;

    expect(store.getState().product.detailStatus.featured?.status).not.toBe('error');
    expect(store.getState().product.detailStatus.featured?.status).toBe('idle');
  });

  it('hides similar products when the first page fails', async () => {
    const store = createAppStore(
      createContainer({
        getSimilarProducts: async () => {
          throw new AppError('server', 'similar failed');
        },
      }),
    );

    await store.dispatch(
      fetchSimilarProducts({ productId: 'tiger-tee-red', cursor: null, mode: 'first' }),
    );

    expect(store.getState().product.similar['tiger-tee-red']?.status).toBe('hidden');
  });

  it('does not set a similar error when the request is aborted', async () => {
    const store = createAppStore(
      createContainer({
        getSimilarProducts: (_id, _cursor, query) =>
          new Promise((_, reject) => {
            query?.signal?.addEventListener('abort', () => {
              reject(new AppError('cancelled', 'Request cancelled'));
            });
          }),
      }),
    );

    const request = store.dispatch(
      fetchSimilarProducts({ productId: 'tiger-tee-red', cursor: null, mode: 'first' }),
    );
    request.abort();
    await request;

    expect(store.getState().product.similar['tiger-tee-red']?.status).toBe('idle');
    expect(store.getState().product.similar['tiger-tee-red']?.pageStatus).toBe('idle');
  });
});
