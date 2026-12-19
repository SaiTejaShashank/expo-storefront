export const UNKNOWN_VALUE = 'unknown';

export type CharacterStatus = 'alive' | 'dead' | 'unknown';

export type CharacterGender = 'female' | 'male' | 'genderless' | 'unknown';

export type ProfileAvatar = {
  base: string;
  width: number;
  height: number;
};

export type UserProfile = {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  gender: CharacterGender;
  origin: string;
  location: string;
  episodeCount: number;
  avatar: ProfileAvatar;
};

export function isKnownStatus(status: CharacterStatus): boolean {
  return status === 'alive' || status === 'dead';
}
