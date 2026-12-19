import type { UserProfile } from './models';
import type { AccountQuery, AccountRepository } from './repository';

export type GetCurrentUserProfile = (id: number, query?: AccountQuery) => Promise<UserProfile>;

export function createGetCurrentUserProfile(repository: AccountRepository): GetCurrentUserProfile {
  return (id, query) => repository.getProfile(id, query);
}
