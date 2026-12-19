import featured from './fixtures/featured.json';
import notFound from './fixtures/not-found.json';
import similarNext from './fixtures/similar-next.json';
import similarStart from './fixtures/similar-start.json';
import tote from './fixtures/acc-canvas-tote-beige.json';
import tigerBlack from './fixtures/tiger-tee-black.json';
import tigerRed from './fixtures/tiger-tee-red.json';
import categories from '@/features/catalog/data/mock/fixtures/categories.json';
import searchEmpty from '@/features/search/data/mock/fixtures/search-empty.json';
import searchIndex from '@/features/search/data/mock/fixtures/search-index.json';

import type { ErrorEnvelopeDto, PageEnvelopeDto, ProductCardDto, ProductDetailDto } from '../dto';

describe('API fixtures', () => {
  it('matches the featured product contract', () => {
    const product = (featured as { data: ProductDetailDto }).data;

    expect(product.id).toBe('tiger-tee-red');
    expect(product.price).toEqual({ amount: 250, currency: 'AED', compareAt: null });
    expect(product.sizes).toHaveLength(4);
    expect(product.colors).toHaveLength(5);
    expect(product.image.base).toBe('/images/tiger-tee-red');
  });

  it('keeps the five-colour Tiger family aligned', () => {
    const red = (tigerRed as { data: ProductDetailDto }).data;
    const black = (tigerBlack as { data: ProductDetailDto }).data;

    expect(red.colors.map((color) => color.productId)).toEqual(
      black.colors.map((color) => color.productId),
    );
  });

  it('allows products with no size picker', () => {
    expect((tote as { data: ProductDetailDto }).data.sizes).toEqual([]);
  });

  it('paginates similar products four at a time and never includes the current product', () => {
    const first = similarStart as PageEnvelopeDto<ProductCardDto[]>;
    const second = similarNext as PageEnvelopeDto<ProductCardDto[]>;

    expect(first.data).toHaveLength(4);
    expect(first.page.hasMore).toBe(true);
    expect(first.data.every((item) => item.id !== 'tiger-tee-red')).toBe(true);
    expect(second.page.hasMore).toBe(false);
    expect(second.page.nextCursor).toBeNull();
  });

  it('contains the full 30-product search index and an empty client result', () => {
    expect(categories.data).toHaveLength(5);
    expect(searchIndex.data).toHaveLength(30);
    expect(searchEmpty.data).toEqual([]);
  });

  it('stores the 404 error envelope', () => {
    expect(notFound as ErrorEnvelopeDto).toEqual({
      error: { code: 'NOT_FOUND', message: 'Product not found' },
    });
  });
});
