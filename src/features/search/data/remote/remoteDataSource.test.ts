import type { ApiClient } from '@/core/network/apiClient';

import searchIndexFixture from '../mock/fixtures/search-index.json';
import { createRemoteSearchDataSource } from './remoteDataSource';

function fakeClient(handler: ApiClient['get']): ApiClient {
  return {
    instance: {} as ApiClient['instance'],
    get: handler,
  };
}

describe('remote search data source', () => {
  it('downloads the index once and filters searchText in memory', async () => {
    const get = jest.fn(async (path: string) => {
      expect(path).toBe('/v1/search/index.json');
      return searchIndexFixture;
    });
    const source = createRemoteSearchDataSource(
      fakeClient(get as ApiClient['get']),
      'https://api.example.test',
    );

    const first = await source.search({ q: 'tiger', limit: 4 });
    const second = await source.search({ q: 'canvas', limit: 4 });

    expect(get).toHaveBeenCalledTimes(1);
    expect(first.items.length).toBeGreaterThan(0);
    expect(first.items.every((item) => item.title.toLowerCase().includes('tiger'))).toBe(true);
    expect(first.items[0]?.image.base.startsWith('https://api.example.test')).toBe(true);
    expect(second.items.some((item) => item.title.toLowerCase().includes('canvas'))).toBe(true);
  });

  it('paginates the filtered index with an in-memory cursor', async () => {
    const source = createRemoteSearchDataSource(
      fakeClient((async () => searchIndexFixture) as ApiClient['get']),
      'https://api.example.test',
    );

    const first = await source.search({ category: 'men', limit: 4 });
    const next = await source.search({ category: 'men', cursor: first.nextCursor, limit: 4 });

    expect(first.items).toHaveLength(4);
    expect(first.hasMore).toBe(true);
    expect(next.items.every((item) => item.categoryId === 'men')).toBe(true);
    expect(next.items.some((item) => first.items.some((seen) => seen.id === item.id))).toBe(false);
  });

  it('reuses the index until the one hour TTL expires', async () => {
    let now = 1_000;
    const get = jest.fn(async () => searchIndexFixture) as unknown as ApiClient['get'] & jest.Mock;
    const source = createRemoteSearchDataSource(
      fakeClient(get as ApiClient['get']),
      'https://api.example.test',
      { now: () => now },
    );

    await source.search({ q: 'tiger' });
    await source.search({ q: 'tiger' });
    expect(get).toHaveBeenCalledTimes(1);

    now = 1_000 + 3_600_000;
    await source.search({ q: 'tiger' });
    expect(get).toHaveBeenCalledTimes(2);
  });
});
