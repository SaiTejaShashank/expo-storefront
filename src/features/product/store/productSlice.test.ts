import { configureStore } from '@reduxjs/toolkit';

import type { Product, ProductCard } from '../domain/models';
import {
  detailFulfilled,
  detailPending,
  detailRejected,
  productReducer,
  productsAdapter,
  similarFulfilled,
  similarPending,
  upsertProducts,
} from './productSlice';

const card: ProductCard = {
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

const product: Product = {
  ...card,
  sizes: [{ code: 'M', label: 'M', inStock: true }],
  colors: [{ name: 'Red', hex: '#c00', productId: 'tiger-tee-red' }],
  description: { summary: 'Soft tee', highlights: ['Cotton'] },
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function createStore() {
  return configureStore({ reducer: { product: productReducer } });
}

describe('productSlice', () => {
  it('normalises products by id', () => {
    const store = createStore();

    store.dispatch(upsertProducts([product]));

    expect(productsAdapter.getSelectors().selectById(store.getState().product, product.id)).toEqual(
      product,
    );
  });

  it('keeps the same entity reference when updatedAt is unchanged', () => {
    const store = createStore();

    store.dispatch(upsertProducts([product]));
    const first = store.getState().product.entities[product.id];

    store.dispatch(upsertProducts([{ ...product, title: 'Changed title' }]));

    expect(store.getState().product.entities[product.id]).toBe(first);
  });

  it('replaces a full product when the price changes', () => {
    const store = createStore();

    store.dispatch(upsertProducts([product]));
    store.dispatch(upsertProducts([{ ...product, price: { ...product.price, amount: 199 } }]));

    expect(store.getState().product.entities[product.id]?.price.amount).toBe(199);
  });

  it('does not replace a full product with a later card payload', () => {
    const store = createStore();

    store.dispatch(upsertProducts([product]));
    store.dispatch(upsertProducts([card]));

    expect(store.getState().product.entities[product.id]).toEqual(product);
  });

  it('ignores a stale detail fulfilment', () => {
    const store = createStore();

    store.dispatch(detailPending({ key: 'featured', requestId: 'new', productId: null }));
    store.dispatch(detailFulfilled({ key: 'featured', requestId: 'old', product }));

    expect(store.getState().product.detailStatus.featured?.status).toBe('loading');
    expect(store.getState().product.entities[product.id]).toBeUndefined();
  });

  it('records a matching detail rejection', () => {
    const store = createStore();

    store.dispatch(detailPending({ key: 'missing', requestId: 'req-1', productId: 'missing' }));
    store.dispatch(
      detailRejected({
        key: 'missing',
        requestId: 'req-1',
        status: 'notFound',
        error: 'Product not found',
      }),
    );

    expect(store.getState().product.detailStatus.missing?.status).toBe('notFound');
  });

  it('appends similar ids on a later page', () => {
    const store = createStore();
    const second: ProductCard = { ...card, id: 'tiger-tee-black', title: 'Tiger Medium Black' };

    store.dispatch(similarPending({ productId: product.id, requestId: 's1', mode: 'first' }));
    store.dispatch(
      similarFulfilled({
        productId: product.id,
        requestId: 's1',
        mode: 'first',
        items: [card],
        nextCursor: '4',
        hasMore: true,
      }),
    );
    store.dispatch(similarPending({ productId: product.id, requestId: 's2', mode: 'more' }));
    store.dispatch(
      similarFulfilled({
        productId: product.id,
        requestId: 's2',
        mode: 'more',
        items: [second],
        nextCursor: null,
        hasMore: false,
      }),
    );

    expect(store.getState().product.similar[product.id]?.ids).toEqual([
      'tiger-tee-red',
      'tiger-tee-black',
    ]);
  });
});
