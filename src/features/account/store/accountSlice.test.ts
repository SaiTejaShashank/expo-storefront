import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import { createAppStore } from '@/core/store/store';

import type { UserProfile } from '../domain/models';
import { selectAccountError, selectAccountProfile, selectAccountStatus } from './accountSelectors';
import { fetchAccountProfile } from './accountThunks';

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

describe('account slice', () => {
  it('stores the loaded profile', async () => {
    const store = createAppStore(createContainer());

    await store.dispatch(fetchAccountProfile({ profileId: 1 }));

    expect(selectAccountStatus(store.getState())).toBe('content');
    expect(selectAccountProfile(store.getState())).toMatchObject({
      id: 1,
      name: 'Rick Sanchez',
    });
  });

  it('maps a missing character onto notFound', async () => {
    const store = createAppStore(
      createContainer({
        getCurrentUserProfile: async () => {
          throw new AppError('notFound', 'Character not found');
        },
      }),
    );

    await store.dispatch(fetchAccountProfile({ profileId: 9999 }));

    expect(selectAccountStatus(store.getState())).toBe('notFound');
    expect(selectAccountError(store.getState())).toBe('Character not found');
    expect(selectAccountProfile(store.getState())).toBeNull();
  });

  it('paints a cached profile before the network refresh finishes', async () => {
    let resolveRefresh: ((value: UserProfile) => void) | undefined;
    const store = createAppStore(
      createContainer({
        peekAccountProfile: () => profile,
        getCurrentUserProfile: () =>
          new Promise<UserProfile>((resolve) => {
            resolveRefresh = resolve;
          }),
      }),
    );

    const pending = store.dispatch(fetchAccountProfile({ profileId: 1 }));

    expect(selectAccountStatus(store.getState())).toBe('content');
    expect(selectAccountProfile(store.getState())?.name).toBe('Rick Sanchez');

    resolveRefresh?.({ ...profile, name: 'Rick Sanchez Updated' });
    await pending;

    expect(selectAccountProfile(store.getState())?.name).toBe('Rick Sanchez Updated');
  });

  it('ignores a stale profile fulfilment', async () => {
    let resolveFirst: ((value: UserProfile) => void) | undefined;
    let calls = 0;
    const store = createAppStore(
      createContainer({
        getCurrentUserProfile: (id) => {
          calls += 1;

          if (calls === 1) {
            return new Promise<UserProfile>((resolve) => {
              resolveFirst = resolve;
            });
          }

          return Promise.resolve({ ...profile, id, name: 'Morty Smith' });
        },
      }),
    );

    const first = store.dispatch(fetchAccountProfile({ profileId: 1 }));
    await store.dispatch(fetchAccountProfile({ profileId: 2 }));

    expect(selectAccountProfile(store.getState())?.name).toBe('Morty Smith');

    resolveFirst?.(profile);
    await first;

    expect(selectAccountProfile(store.getState())?.name).toBe('Morty Smith');
    expect(selectAccountStatus(store.getState())).toBe('content');
  });
});
