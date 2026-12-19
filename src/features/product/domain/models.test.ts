import {
  createPage,
  hasSelectableSizes,
  isSizeInStock,
  type Product,
  type ProductCard,
} from './models';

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
  sizes: [
    { code: 'S', label: 'S', inStock: true },
    { code: 'XL', label: 'XL', inStock: false },
  ],
  colors: [{ name: 'Red', hex: '#C62828', productId: 'tiger-tee-red' }],
  description: { summary: 'A tee.', highlights: ['Round neck.'] },
  updatedAt: '2026-12-10T09:00:00Z',
};

describe('product domain models', () => {
  it('builds a page with cursor metadata', () => {
    expect(createPage([card], 'next', true)).toEqual({
      items: [card],
      nextCursor: 'next',
      hasMore: true,
    });
  });

  it('treats an empty size list as no picker', () => {
    expect(hasSelectableSizes({ ...product, sizes: [] })).toBe(false);
    expect(hasSelectableSizes(product)).toBe(true);
  });

  it('reports stock from the size flag', () => {
    expect(isSizeInStock(product.sizes[0]!)).toBe(true);
    expect(isSizeInStock(product.sizes[1]!)).toBe(false);
  });
});
