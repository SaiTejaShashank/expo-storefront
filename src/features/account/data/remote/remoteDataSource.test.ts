import { AppError } from '@/core/errors/appError';
import type { ApiClient } from '@/core/network/apiClient';

import characterOne from '../mock/fixtures/character-1.json';
import { createRemoteAccountDataSource } from './remoteDataSource';

function fakeClient(handler: ApiClient['get']): ApiClient {
  return {
    instance: {} as ApiClient['instance'],
    get: handler,
  };
}

describe('remote account data source', () => {
  it('loads a character from the Rick and Morty path and maps it', async () => {
    const get = jest.fn(async (path: string) => {
      expect(path).toBe('/api/character/1');
      return characterOne;
    });
    const source = createRemoteAccountDataSource(fakeClient(get as ApiClient['get']));

    await expect(source.getProfile(1)).resolves.toMatchObject({
      id: 1,
      name: 'Rick Sanchez',
      status: 'alive',
      episodeCount: 51,
    });
    expect(get).toHaveBeenCalledWith('/api/character/1', { signal: undefined });
  });

  it('throws parse when the payload cannot be mapped', async () => {
    const source = createRemoteAccountDataSource(
      fakeClient((async () => ({ id: 1, name: 'Rick' })) as ApiClient['get']),
    );

    await expect(source.getProfile(1)).rejects.toMatchObject({ code: 'parse' });
  });

  it('forwards a notFound error from the client', async () => {
    const source = createRemoteAccountDataSource(
      fakeClient((async () => {
        throw new AppError('notFound', 'Not found');
      }) as ApiClient['get']),
    );

    await expect(source.getProfile(9999)).rejects.toMatchObject({ code: 'notFound' });
  });
});
