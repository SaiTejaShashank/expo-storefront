import {
  UNKNOWN_VALUE,
  type CharacterGender,
  type CharacterStatus,
  type UserProfile,
} from '../domain/models';
import type { CharacterDto } from './dto';

const AVATAR_SIZE = 300;

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function unknownIfEmpty(value: unknown): string {
  const trimmed = asTrimmedString(value);
  return trimmed.length > 0 ? trimmed : UNKNOWN_VALUE;
}

export function mapStatus(value: unknown): CharacterStatus {
  const normalized = asTrimmedString(value).toLowerCase();

  if (normalized === 'alive' || normalized === 'dead') {
    return normalized;
  }

  return 'unknown';
}

export function mapGender(value: unknown): CharacterGender {
  const normalized = asTrimmedString(value).toLowerCase();

  if (normalized === 'female' || normalized === 'male' || normalized === 'genderless') {
    return normalized;
  }

  return 'unknown';
}

function placeName(place: CharacterDto['origin'] | undefined): string {
  return unknownIfEmpty(place?.name);
}

export function mapCharacter(dto: CharacterDto | undefined): UserProfile | undefined {
  if (!dto || typeof dto.id !== 'number' || !Number.isFinite(dto.id)) {
    return undefined;
  }

  const image = asTrimmedString(dto.image);

  if (!image) {
    return undefined;
  }

  const episodes = Array.isArray(dto.episode) ? dto.episode : [];

  return {
    id: dto.id,
    name: unknownIfEmpty(dto.name),
    status: mapStatus(dto.status),
    species: unknownIfEmpty(dto.species),
    gender: mapGender(dto.gender),
    origin: placeName(dto.origin),
    location: placeName(dto.location),
    episodeCount: episodes.length,
    avatar: {
      base: image,
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
    },
  };
}
