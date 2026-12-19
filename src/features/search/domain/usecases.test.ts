import type { CatalogRepository } from '@/features/catalog/domain/repository';
import type { Page, ProductCard } from '@/features/product/domain/models';

import type { SearchRepository } from './repository';
import { createGetCategories, createSearchProducts, normalizeSearchQuery } from './usecases';

const card: ProductCard = {
  id: 'ftw-running-shoe-black',
  title: 'Chunky Running Shoe',
  brand: 'Nova Label',
  categoryId: 'ftw',
  price: { amount: 380, currency: 'AED', compareAt: 460 },
  image: {
    base: '/images/ftw-running-shoe-black',
    width: 1080,
    height: 1350,
    alt: 'Black chunky running shoe, side view',
  },
};

function fakeSearchRepository(
  impl?: SearchRepository['search'],
): SearchRepository & { calls: Parameters<SearchRepository['search']>[0][] } {
  const calls: Parameters<SearchRepository['search']>[0][] = [];

  return {
    calls,
    async search(request) {
      calls.push(request);
      if (impl) {
        return impl(request);
      }

      const page: Page<ProductCard> = { items: [card], nextCursor: null, hasMore: false };
      return page;
    },
  };
}

describe('normalizeSearchQuery', () => {
  it('trims, lowercases and collapses spaces', () => {
    expect(normalizeSearchQuery('  Chunky   Running  ')).toBe('chunky running');
  });
});

describe('search use cases', () => {
  it('normalises the query before calling the repository', async () => {
    const repository = fakeSearchRepository();
    const searchProducts = createSearchProducts(repository);

    await searchProducts({ q: '  Chunky   Shoe ', category: ' ftw ' });

    expect(repository.calls[0]).toMatchObject({
      q: 'chunky shoe',
      category: 'ftw',
    });
  });

  it('omits an empty normalised query', async () => {
    const repository = fakeSearchRepository();
    const searchProducts = createSearchProducts(repository);

    await searchProducts({ q: '   ', category: 'men' });

    expect(repository.calls[0]?.q).toBeUndefined();
    expect(repository.calls[0]?.category).toBe('men');
  });

  it('returns categories from the catalog repository', async () => {
    const catalog: CatalogRepository = {
      getCategories: async () => [{ id: 'men', label: 'MEN' }],
    };
    const getCategories = createGetCategories(catalog);

    await expect(getCategories()).resolves.toEqual([{ id: 'men', label: 'MEN' }]);
  });
});
