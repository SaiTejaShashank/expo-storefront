import type { UserProfile } from '../domain/models';
import type { AccountQuery, AccountRepository } from '../domain/repository';

export type { AccountQuery, AccountRepository } from '../domain/repository';

const liveCaches: (() => void)[] = [];

export function clearAccountCaches(): void {
  for (const clear of liveCaches) {
    clear();
  }
}

export function createAccountRepository(source: AccountRepository): AccountRepository {
  const cache = new Map<number, UserProfile>();
  const inflight = new Map<number, Promise<UserProfile>>();

  liveCaches.push(() => {
    cache.clear();
    inflight.clear();
  });

  return {
    async getProfile(id: number, query?: AccountQuery) {
      const cached = cache.get(id);

      if (cached) {
        return cached;
      }

      const pending = inflight.get(id);

      if (pending) {
        return pending;
      }

      const request = source
        .getProfile(id, query)
        .then((profile) => {
          cache.set(id, profile);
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
