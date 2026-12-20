import { getJSON, setJSON } from '@/core/storage/kv';

import type { UserProfile } from '../domain/models';

export type ProfileSnapshotStore = {
  read(id: number): UserProfile | undefined;
  write(profile: UserProfile): void;
};

function isProfile(value: unknown): value is UserProfile {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const profile = value as UserProfile;
  return (
    typeof profile.id === 'number' &&
    typeof profile.name === 'string' &&
    typeof profile.avatar?.base === 'string'
  );
}

export function profileSnapshotKey(id: number): string {
  return `account:profile-snapshot:${id}`;
}

export function createProfileSnapshotStore(): ProfileSnapshotStore {
  return {
    read(id) {
      const stored = getJSON<unknown>(profileSnapshotKey(id));
      return isProfile(stored) ? stored : undefined;
    },
    write(profile) {
      setJSON(profileSnapshotKey(profile.id), profile);
    },
  };
}
