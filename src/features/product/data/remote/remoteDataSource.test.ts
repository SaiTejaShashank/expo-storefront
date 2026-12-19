import { AppError } from '@/core/errors/appError';
import type { ApiClient } from '@/core/network/apiClient';

import featuredFixture from '../mock/fixtures/featured.json';
import similarStartFixture from '../mock/fixtures/similar-start.json';
import tigerBlackFixture from '../mock/fixtures/tiger-tee-black.json';
import { createRemoteProductDataSource } from './remoteDataSource';

function fakeClient(handler: ApiClient['get']): ApiClient {
  return {
    instance: {} as ApiClient['instance'],
    get: handler,
  };
}

describe('remote product data source', () => {
  it('loads featured and detail from static JSON paths', async () => {
    const get = jest.fn(async (path: string) => {
      if (path === '/v1/products/featured.json') {
        return featuredFixture;
      }

      if (path === '/v1/products/tiger-tee-black.json') {
        return tigerBlackFixture;
      }

      throw new AppError('notFound', 'missing');
    });
    const source = createRemoteProductDataSource(
      fakeClient(get as ApiClient['get']),
      'https://api.example.test',
    );

    await expect(source.getFeatured()).resolves.toMatchObject({
      id: 'tiger-tee-red',
      image: { base: 'https://api.example.test/images/tiger-tee-red' },
    });
    await expect(source.getProduct('tiger-tee-black')).resolves.toMatchObject({
      id: 'tiger-tee-black',
    });
    expect(get).toHaveBeenCalledWith('/v1/products/featured.json', { signal: undefined });
  });

  it('loads the similar start page and a cursor page', async () => {
    const get = jest.fn(async (path: string) => {
      if (path.endsWith('/similar/start.json')) {
        return similarStartFixture;
      }

      return {
        data: similarStartFixture.data.slice(0, 1),
        page: { nextCursor: null, hasMore: false, limit: 4 },
      };
    });
    const source = createRemoteProductDataSource(
      fakeClient(get as ApiClient['get']),
      'https://api.example.test',
    );

    const first = await source.getSimilar('tiger-tee-red', null);
    const next = await source.getSimilar('tiger-tee-red', first.nextCursor);

    expect(get).toHaveBeenNthCalledWith(1, '/v1/products/tiger-tee-red/similar/start.json', {
      signal: undefined,
    });
    expect(get).toHaveBeenNthCalledWith(
      2,
      `/v1/products/tiger-tee-red/similar/${first.nextCursor}.json`,
      { signal: undefined },
    );
    expect(first.items.length).toBeGreaterThan(0);
    expect(next.hasMore).toBe(false);
  });

  it('maps a missing product to notFound', async () => {
    const source = createRemoteProductDataSource(
      fakeClient(async () => {
        throw new AppError('notFound', 'Product not found');
      }),
      'https://api.example.test',
    );

    await expect(source.getProduct('missing')).rejects.toMatchObject({ code: 'notFound' });
  });
});
