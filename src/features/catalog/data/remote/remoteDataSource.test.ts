import type { ApiClient } from '@/core/network/apiClient';

import categoriesFixture from '../mock/fixtures/categories.json';
import { createRemoteCatalogDataSource } from './remoteDataSource';

function fakeClient(handler: ApiClient['get']): ApiClient {
  return {
    instance: {} as ApiClient['instance'],
    get: handler,
  };
}

describe('remote catalog data source', () => {
  it('loads categories from the static JSON path', async () => {
    const get = jest.fn(async (path: string) => {
      expect(path).toBe('/v1/categories.json');
      return categoriesFixture;
    });
    const source = createRemoteCatalogDataSource(fakeClient(get as ApiClient['get']));

    await expect(source.getCategories()).resolves.toEqual(categoriesFixture.data);
  });

  it('reuses categories until the one hour TTL expires', async () => {
    let now = 1_000;
    const get = jest.fn(async () => categoriesFixture) as unknown as ApiClient['get'] & jest.Mock;
    const source = createRemoteCatalogDataSource(fakeClient(get as ApiClient['get']), {
      now: () => now,
    });

    await source.getCategories();
    await source.getCategories();
    expect(get).toHaveBeenCalledTimes(1);

    now = 1_000 + 3_600_000;
    await source.getCategories();
    expect(get).toHaveBeenCalledTimes(2);
  });
});
