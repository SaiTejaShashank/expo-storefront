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
    expect(store.getState().product.detailStatus.featured?.status).toBe('loading');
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

    expect(store.getState().product.similar['tiger-tee-red']?.status).not.toBe('hidden');
    expect(store.getState().product.similar['tiger-tee-red']?.pageStatus).not.toBe('pageError');
  });
});
