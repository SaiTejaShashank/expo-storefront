import { AppError } from '@/core/errors/appError';
import { clearAll } from '@/core/storage/kv';

import type { Page, Product, ProductCard } from '../domain/models';
import type { ProductRepository } from '../domain/repository';
import { createFeaturedSnapshotStore } from './featuredSnapshot';
import { createProductRepository } from './repository';

const product: Product = {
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
  sizes: [{ code: 'M', label: 'M', inStock: true }],
  colors: [],
  description: { summary: 'Soft tee', highlights: [] },
  updatedAt: '2026-12-10T09:00:00Z',
};

const similarCard: ProductCard = {
  id: 'tiger-tee-black',
  title: 'Tiger Medium Black',
  brand: 'Nova Label',
  categoryId: 'men',
  price: { amount: 250, currency: 'AED', compareAt: null },
  image: product.image,
};

function fakeSource(overrides: Partial<ProductRepository> = {}): ProductRepository {
  return {
    getFeatured: async () => product,
    getProduct: async (id) => ({ ...product, id }),
    getSimilar: async () => ({
      items: [similarCard],
      nextCursor: 'next',
      hasMore: true,
    }),
    ...overrides,
  };
}

describe('product repository cache policy', () => {
  beforeEach(() => {
    clearAll();
  });

  it('always refetches product detail and keeps the last payload for SWR', async () => {
    let calls = 0;
    const repository = createProductRepository(
      fakeSource({
        getProduct: async (id) => {
          calls += 1;
          return { ...product, id, price: { ...product.price, amount: 250 + calls } };
        },
      }),
      { dataSource: 'api' },
    );

    await repository.getProduct('tiger-tee-red');
    expect(repository.peekDetail('tiger-tee-red')?.price.amount).toBe(251);

    const refreshed = await repository.getProduct('tiger-tee-red');

    expect(calls).toBe(2);
    expect(refreshed.price.amount).toBe(252);
    expect(repository.peekDetail('tiger-tee-red')?.price.amount).toBe(252);
  });

  it('snapshots the featured product to storage for a cold start', async () => {
    const snapshot = createFeaturedSnapshotStore('api');
    const first = createProductRepository(fakeSource(), { dataSource: 'api', snapshot });

    await first.getFeatured();

    const cold = createProductRepository(
      fakeSource({
        getFeatured: async () => {
          throw new AppError('network', 'offline');
        },
      }),
      { dataSource: 'api', snapshot },
    );

    expect(cold.peekFeatured()?.id).toBe('tiger-tee-red');
  });

  it('caches similar start pages for 300 seconds and skips cursor pages', async () => {
    let now = 1_000;
    let calls = 0;
    const repository = createProductRepository(
      fakeSource({
        getSimilar: async (_id, cursor) => {
          calls += 1;
          const page: Page<ProductCard> = {
            items: [similarCard],
            nextCursor: cursor ? null : 'next',
            hasMore: !cursor,
          };
          return page;
        },
      }),
      { dataSource: 'api', now: () => now },
    );

    await repository.getSimilar('tiger-tee-red', null);
    await repository.getSimilar('tiger-tee-red', null);
    expect(calls).toBe(1);

    await repository.getSimilar('tiger-tee-red', 'next');
    await repository.getSimilar('tiger-tee-red', 'next');
    expect(calls).toBe(3);

    now = 1_000 + 300_000;
    await repository.getSimilar('tiger-tee-red', null);
    expect(calls).toBe(4);
  });

  it('keeps mock and api cache entries apart', async () => {
    const api = createProductRepository(fakeSource(), { dataSource: 'api' });
    const mock = createProductRepository(
      fakeSource({
        getProduct: async (id) => ({ ...product, id, title: 'Mock title' }),
      }),
      { dataSource: 'mock' },
    );

    await api.getProduct('tiger-tee-red');
    await mock.getProduct('tiger-tee-red');

    expect(api.peekDetail('tiger-tee-red')?.title).toBe('Tiger Medium Red');
    expect(mock.peekDetail('tiger-tee-red')?.title).toBe('Mock title');
  });
});
