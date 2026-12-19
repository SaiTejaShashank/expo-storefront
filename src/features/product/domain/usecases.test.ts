import { AppError } from '@/core/errors/appError';

import type { Product, ProductCard } from './models';
import type { ProductRepository } from './repository';
import {
  createGetFeaturedProduct,
  createGetProductDetail,
  createGetSimilarProducts,
} from './usecases';

const card: ProductCard = {
  id: 'tiger-tee-black',
  title: 'Tiger Medium Black',
  brand: 'Nova Label',
  categoryId: 'men',
  price: { amount: 250, currency: 'AED', compareAt: null },
  image: {
    base: '/images/tiger-tee-black',
    width: 1080,
    height: 1350,
    alt: 'Black graphic T-shirt, front view',
  },
};

const product: Product = {
  ...card,
  id: 'tiger-tee-red',
  title: 'Tiger Medium Red',
  sizes: [{ code: 'S', label: 'S', inStock: true }],
  colors: [],
  description: { summary: 'A tee.', highlights: [] },
  updatedAt: '2026-12-10T09:00:00Z',
};

function fakeRepository(overrides: Partial<ProductRepository> = {}): ProductRepository {
  return {
    getFeatured: async () => product,
    getProduct: async (id) => ({ ...product, id }),
    getSimilar: async () => ({
      items: [card, { ...card, id: 'tiger-tee-red', title: 'Tiger Medium Red' }],
      nextCursor: null,
      hasMore: false,
    }),
    ...overrides,
  };
}

describe('product use cases', () => {
  it('returns the featured product from the repository', async () => {
    const getFeaturedProduct = createGetFeaturedProduct(fakeRepository());

    await expect(getFeaturedProduct()).resolves.toMatchObject({ id: 'tiger-tee-red' });
  });

  it('loads a product by id', async () => {
    const getProductDetail = createGetProductDetail(fakeRepository());

    await expect(getProductDetail('tiger-tee-black')).resolves.toMatchObject({
      id: 'tiger-tee-black',
    });
  });

  it('forwards repository errors', async () => {
    const getProductDetail = createGetProductDetail(
      fakeRepository({
        getProduct: async () => {
          throw new AppError('notFound', 'Product not found');
        },
      }),
    );

    await expect(getProductDetail('missing')).rejects.toMatchObject({ code: 'notFound' });
  });

  it('drops the current product from similar results', async () => {
    const getSimilarProducts = createGetSimilarProducts(fakeRepository());
    const page = await getSimilarProducts('tiger-tee-red', null);

    expect(page.items.map((item) => item.id)).toEqual(['tiger-tee-black']);
  });
});
