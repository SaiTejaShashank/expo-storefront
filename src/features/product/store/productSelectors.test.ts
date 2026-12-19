import { createContainer } from '@/app-di/container';
import { createAppStore } from '@/core/store/store';

import { fetchProductDetail, fetchSimilarProducts } from './productThunks';
import { makeSelectProductDetail, makeSelectSimilarCards } from './productSelectors';
import { upsertProducts } from './productSlice';

describe('product selectors', () => {
  it('returns the same similar cards reference when unrelated state changes', async () => {
    const store = createAppStore(createContainer());
    const selectSimilarCards = makeSelectSimilarCards();

    await store.dispatch(fetchProductDetail({ productId: 'tiger-tee-red' }));
    await store.dispatch(
      fetchSimilarProducts({ productId: 'tiger-tee-red', cursor: null, mode: 'first' }),
    );

    const first = selectSimilarCards(store.getState(), 'tiger-tee-red');

    store.dispatch(
      upsertProducts([
        {
          id: 'unrelated-product',
          title: 'Unrelated',
          brand: 'Nova Label',
          categoryId: 'men',
          price: { amount: 10, currency: 'AED', compareAt: null },
          image: {
            base: '/images/unrelated',
            width: 100,
            height: 100,
            alt: 'Unrelated',
          },
        },
      ]),
    );

    const second = selectSimilarCards(store.getState(), 'tiger-tee-red');

    expect(second).toBe(first);
    expect(first.length).toBeGreaterThan(0);
  });

  it('returns the same detail reference when similar state changes', async () => {
    const store = createAppStore(createContainer());
    const selectProductDetail = makeSelectProductDetail();

    await store.dispatch(fetchProductDetail({ productId: 'tiger-tee-red' }));
    const first = selectProductDetail(store.getState(), 'tiger-tee-red');

    await store.dispatch(
      fetchSimilarProducts({ productId: 'tiger-tee-red', cursor: null, mode: 'first' }),
    );

    const second = selectProductDetail(store.getState(), 'tiger-tee-red');

    expect(first?.id).toBe('tiger-tee-red');
    expect(second).toBe(first);
  });
});
