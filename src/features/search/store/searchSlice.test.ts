import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import { createAppStore } from '@/core/store/store';
import type { Page, ProductCard } from '@/features/product/domain/models';

import { makeSelectSearchCards, makeSelectSearchQuery } from './searchSelectors';
import { fetchSearchResults } from './searchThunks';

const tiger: ProductCard = {
  id: 'tiger-tee-red',
  title: 'Tiger Medium Red',
  brand: 'Nova Label',
  categoryId: 'men',
  price: { amount: 250, currency: 'AED', compareAt: null },
  image: {
    base: '/images/tiger-tee-red',
    width: 1080,
    height: 1350,
    alt: 'Red graphic T-shirt, front view',
  },
};

const shoe: ProductCard = {
  ...tiger,
  id: 'ftw-running-shoe-black',
  title: 'Chunky Running Shoe',
  categoryId: 'ftw',
};

describe('search slice', () => {
  it('stores result ids and shares cards through product entities', async () => {
    const store = createAppStore(createContainer());

    await store.dispatch(
      fetchSearchResults({ q: 'tiger', category: null, cursor: null, limit: 20, mode: 'first' }),
    );

    const query = makeSelectSearchQuery()(store.getState(), 'tiger', null);
    const cards = makeSelectSearchCards()(store.getState(), 'tiger', null);

    expect(query.status).toBe('content');
    expect(cards.some((card) => card.id === 'tiger-tee-red')).toBe(true);
    expect(store.getState().product.entities['tiger-tee-red']?.id).toBe('tiger-tee-red');
  });

  it('ignores a stale search fulfilment', async () => {
    let resolveSlow: ((page: Page<ProductCard>) => void) | undefined;
    let calls = 0;
    const store = createAppStore(
      createContainer({
        searchProducts: () => {
          calls += 1;

          if (calls === 1) {
            return new Promise<Page<ProductCard>>((resolve) => {
              resolveSlow = resolve;
            });
          }

          return Promise.resolve({ items: [shoe], nextCursor: null, hasMore: false });
        },
      }),
    );

    const first = store.dispatch(
      fetchSearchResults({ q: 'slow', category: null, cursor: null, limit: 20, mode: 'first' }),
    );
    await store.dispatch(
      fetchSearchResults({ q: 'slow', category: null, cursor: null, limit: 20, mode: 'first' }),
    );

    expect(makeSelectSearchCards()(store.getState(), 'slow', null)[0]?.id).toBe(
      'ftw-running-shoe-black',
    );

    resolveSlow?.({ items: [tiger], nextCursor: null, hasMore: false });
    await first;

    expect(makeSelectSearchCards()(store.getState(), 'slow', null)[0]?.id).toBe(
      'ftw-running-shoe-black',
    );
  });

  it('does not set a search error when the request is aborted', async () => {
    const store = createAppStore(
      createContainer({
        searchProducts: ({ signal }) =>
          new Promise((_, reject) => {
            signal?.addEventListener('abort', () => {
              reject(new AppError('cancelled', 'Request cancelled'));
            });
          }),
      }),
    );

    const request = store.dispatch(
      fetchSearchResults({ q: 'tiger', category: null, cursor: null, limit: 20, mode: 'first' }),
    );
    request.abort();
    await request;

    expect(makeSelectSearchQuery()(store.getState(), 'tiger', null).status).not.toBe('error');
  });
});
