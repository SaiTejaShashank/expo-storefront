import type { UserProfile } from '../domain/models';
import type { AccountQuery, AccountRepository } from '../domain/repository';
import { createProfileSnapshotStore, type ProfileSnapshotStore } from './profileSnapshot';

export type { AccountQuery, AccountRepository } from '../domain/repository';

export type CachedAccountRepository = AccountRepository & {
  peekProfile(id: number): UserProfile | undefined;
};

const liveCaches: (() => void)[] = [];

export function clearAccountCaches(): void {
  for (const clear of liveCaches) {
    clear();
  }
}

export function createAccountRepository(
  source: AccountRepository,
  snapshot: ProfileSnapshotStore = createProfileSnapshotStore(),
): CachedAccountRepository {
  const cache = new Map<number, UserProfile>();
  const inflight = new Map<number, Promise<UserProfile>>();

  liveCaches.push(() => {
    cache.clear();
    inflight.clear();
  });

  return {
    peekProfile(id) {
      return cache.get(id) ?? snapshot.read(id);
    },
    async getProfile(id: number, query?: AccountQuery) {
      const pending = inflight.get(id);

      if (pending) {
        return pending;
      }

      const request = source
        .getProfile(id, query)
        .then((profile) => {
          cache.set(id, profile);
          snapshot.write(profile);
          return profile;
        })
        .finally(() => {
          inflight.delete(id);
        });

      inflight.set(id, request);
      return request;
    },
  };
}
