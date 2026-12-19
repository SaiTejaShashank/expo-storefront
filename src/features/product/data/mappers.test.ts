import featured from './mock/fixtures/featured.json';
import similarNext from './mock/fixtures/similar-next.json';
import similarStart from './mock/fixtures/similar-start.json';
import tote from './mock/fixtures/acc-canvas-tote-beige.json';
import tigerRed from './mock/fixtures/tiger-tee-red.json';
import type { PageEnvelopeDto, ProductCardDto, ProductDetailDto } from './dto';
import { mapPage, mapProduct, mapSimilarProducts } from './mappers';

const featuredProduct = (featured as { data: ProductDetailDto }).data;
const toteProduct = (tote as { data: ProductDetailDto }).data;
const similarFirst = similarStart as PageEnvelopeDto<ProductCardDto[]>;
const similarSecond = similarNext as PageEnvelopeDto<ProductCardDto[]>;

describe('product mappers', () => {
  it('maps the featured fixture into a domain product', () => {
    const product = mapProduct(featuredProduct);

    expect(product).toMatchObject({
      id: 'tiger-tee-red',
      title: 'Tiger Medium Red',
      price: { amount: 250, currency: 'AED', compareAt: null },
      image: { base: '/images/tiger-tee-red', alt: 'Red graphic T-shirt, front view' },
    });
    expect(product?.sizes.map((size) => size.code)).toEqual(['S', 'M', 'L', 'XL']);
    expect(product?.sizes.find((size) => size.code === 'XL')?.inStock).toBe(false);
    expect(product?.colors).toHaveLength(5);
    expect(product?.description.highlights).toEqual([
      'Short-sleeved T-shirt.',
      'Round neck.',
      'Graphic motif embroidered on the chest.',
    ]);
  });

  it('keeps an empty size list from the tote fixture', () => {
    expect(mapProduct(toteProduct)?.sizes).toEqual([]);
    expect(mapProduct(toteProduct)?.colors).toEqual([]);
  });

  it('defaults missing arrays to empty', () => {
    const mapped = mapProduct({
      ...featuredProduct,
      sizes: undefined as unknown as ProductDetailDto['sizes'],
      colors: undefined as unknown as ProductDetailDto['colors'],
      description: undefined as unknown as ProductDetailDto['description'],
    });

    expect(mapped?.sizes).toEqual([]);
    expect(mapped?.colors).toEqual([]);
    expect(mapped?.description).toEqual({ summary: '', highlights: [] });
  });

  it('drops a product whose image has no URL', () => {
    expect(
      mapProduct({
        ...featuredProduct,
        image: { ...featuredProduct.image, base: '   ' },
      }),
    ).toBeUndefined();
  });

  it('drops similar cards without an image and the current product', () => {
    const current = (tigerRed as { data: ProductDetailDto }).data;
    const cards = [
      ...similarFirst.data,
      {
        ...similarFirst.data[0]!,
        id: current.id,
        title: current.title,
      },
      {
        ...similarFirst.data[0]!,
        id: 'broken-image',
        image: { ...similarFirst.data[0]!.image, base: '' },
      },
    ];

    const mapped = mapSimilarProducts(cards, current.id);

    expect(mapped.map((item) => item.id)).toEqual(similarFirst.data.map((item) => item.id));
    expect(mapped.some((item) => item.id === current.id)).toBe(false);
  });

  it('maps similar pages from the fixtures', () => {
    const first = mapPage(
      mapSimilarProducts(similarFirst.data, 'tiger-tee-red'),
      similarFirst.page,
    );
    const second = mapPage(
      mapSimilarProducts(similarSecond.data, 'tiger-tee-red'),
      similarSecond.page,
    );

    expect(first.items).toHaveLength(4);
    expect(first.hasMore).toBe(true);
    expect(first.nextCursor).toBe('eyJvIjo0fQ');
    expect(second.hasMore).toBe(false);
    expect(second.nextCursor).toBeNull();
    expect(first.items.every((item) => item.id !== 'tiger-tee-red')).toBe(true);
    expect(
      second.items.find((item) => item.id === 'acc-aviator-sunglasses-gold')?.price.compareAt,
    ).toBe(210);
  });
});
