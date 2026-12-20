import { clearAll } from '@/core/storage/kv';

import type { UserProfile } from '../domain/models';
import type { AccountRepository } from '../domain/repository';
import { clearAccountCaches, createAccountRepository } from './repository';

const profile: UserProfile = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'alive',
  species: 'Human',
  gender: 'male',
  origin: 'Earth (C-137)',
  location: 'Citadel of Ricks',
  episodeCount: 51,
  avatar: {
    base: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    width: 300,
    height: 300,
  },
};

function fakeSource(overrides: Partial<AccountRepository> = {}): AccountRepository {
  return {
    getProfile: async (id) => ({ ...profile, id }),
    ...overrides,
  };
}

describe('account repository cache policy', () => {
  afterEach(() => {
    clearAccountCaches();
  });

  it('returns a cached profile for peek after the first load', async () => {
    const getProfile = jest.fn(async (id: number) => ({ ...profile, id }));
    const repository = createAccountRepository(fakeSource({ getProfile }));

    await expect(repository.getProfile(1)).resolves.toMatchObject({ name: 'Rick Sanchez' });
    expect(repository.peekProfile(1)).toMatchObject({ name: 'Rick Sanchez' });
    await expect(repository.getProfile(1)).resolves.toMatchObject({ name: 'Rick Sanchez' });

    expect(getProfile).toHaveBeenCalledTimes(2);
  });

  it('caches each profile id separately', async () => {
    const getProfile = jest.fn(async (id: number) => ({ ...profile, id, name: `Character ${id}` }));
    const repository = createAccountRepository(fakeSource({ getProfile }));

    await expect(repository.getProfile(1)).resolves.toMatchObject({ id: 1 });
    await expect(repository.getProfile(2)).resolves.toMatchObject({ id: 2, name: 'Character 2' });

    expect(getProfile).toHaveBeenCalledTimes(2);
  });

  it('peeks the MMKV snapshot after a cold start', async () => {
    const repository = createAccountRepository(fakeSource());

    await repository.getProfile(1);
    clearAccountCaches();

    const cold = createAccountRepository(fakeSource());
    expect(cold.peekProfile(1)).toMatchObject({ id: 1, name: 'Rick Sanchez' });
    clearAll();
  });

  it('does not cache a failed request', async () => {
    const getProfile = jest
      .fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(profile);
    const repository = createAccountRepository(fakeSource({ getProfile }));

    await expect(repository.getProfile(1)).rejects.toThrow('network');
    await expect(repository.getProfile(1)).resolves.toMatchObject({ id: 1 });
    expect(getProfile).toHaveBeenCalledTimes(2);
  });
});
