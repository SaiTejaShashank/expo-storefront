import type { UserProfile } from './models';

export type AccountQuery = {
  signal?: AbortSignal;
};

export type AccountRepository = {
  getProfile(id: number, query?: AccountQuery): Promise<UserProfile>;
};
