import { AppError } from '@/core/errors/appError';

import { createProductRepository } from '../repository';
import { createMockProductDataSource, resetMockKnob, setMockKnob } from './mockDataSource';

describe('mock product data source', () => {
  const source = createMockProductDataSource();
  let repository = createProductRepository(source);

  beforeEach(() => {
    repository = createProductRepository(source);
  });

  afterEach(() => {
    resetMockKnob();
  });

  it('returns the featured product from fixtures', async () => {
    const product = await repository.getFeatured();

    expect(product.id).toBe('tiger-tee-red');
    expect(product.sizes).toHaveLength(4);
    expect(product.colors).toHaveLength(5);
  });

  it('returns a fixture product by id', async () => {
    const product = await repository.getProduct('acc-canvas-tote-beige');

    expect(product.sizes).toEqual([]);
    expect(product.title).toBe('Canvas Tote Bag');
  });

  it('synthesises a tiger sibling so colour switching can load it', async () => {
    const product = await repository.getProduct('tiger-tee-mint');

    expect(product.id).toBe('tiger-tee-mint');
    expect(product.colors.map((color) => color.productId)).toContain('tiger-tee-red');
    expect(product.sizes.length).toBeGreaterThan(0);
  });

  it('throws notFound for an unknown product', async () => {
    await expect(repository.getProduct('missing-product')).rejects.toMatchObject({
      code: 'notFound',
    });
  });

  it('paginates similar products with the fixture cursor', async () => {
    const first = await repository.getSimilar('tiger-tee-red', null);
    const second = await repository.getSimilar('tiger-tee-red', first.nextCursor);

    expect(first.items).toHaveLength(4);
    expect(first.hasMore).toBe(true);
    expect(first.items.every((item) => item.id !== 'tiger-tee-red')).toBe(true);
    expect(second.hasMore).toBe(false);
    expect(second.nextCursor).toBeNull();
  });

  it('fails detail when the mock knob is set to error', async () => {
    setMockKnob({ detail: 'error' });

    await expect(repository.getFeatured()).rejects.toBeInstanceOf(AppError);
  });

  it('fails detail as notFound when the mock knob is set', async () => {
    setMockKnob({ detail: 'notFound' });

    await expect(repository.getProduct('tiger-tee-red')).rejects.toMatchObject({
      code: 'notFound',
    });
  });

  it('fails the similar rail independently of detail', async () => {
    setMockKnob({ similar: 'error' });

    await expect(repository.getFeatured()).resolves.toMatchObject({ id: 'tiger-tee-red' });
    await expect(repository.getSimilar('tiger-tee-red', null)).rejects.toMatchObject({
      code: 'server',
    });
  });

  it('fails only later similar pages when the pageError knob is set', async () => {
    setMockKnob({ similar: 'pageError' });

    await expect(repository.getSimilar('tiger-tee-red', null)).resolves.toMatchObject({
      hasMore: true,
    });
    await expect(repository.getSimilar('tiger-tee-red', 'eyJvIjo0fQ')).rejects.toMatchObject({
      code: 'server',
    });
  });

  it('aborts a request when the signal is already cancelled', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(repository.getFeatured({ signal: controller.signal })).rejects.toMatchObject({
      code: 'cancelled',
    });
  });
});
