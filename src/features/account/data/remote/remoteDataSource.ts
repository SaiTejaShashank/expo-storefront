import { AppError } from '@/core/errors/appError';
import type { ApiClient } from '@/core/network/apiClient';

import type { AccountQuery, AccountRepository } from '../../domain/repository';
import type { CharacterDto } from '../dto';
import { mapCharacter } from '../mappers';

export const RICK_AND_MORTY_URL = 'https://rickandmortyapi.com';

function requireProfile(dto: CharacterDto | undefined) {
  const profile = mapCharacter(dto);

  if (!profile) {
    throw new AppError('parse', 'Character payload could not be mapped');
  }

  return profile;
}

export function createRemoteAccountDataSource(client: ApiClient): AccountRepository {
  return {
    async getProfile(id: number, query?: AccountQuery) {
      const payload = await client.get<CharacterDto>(`/api/character/${id}`, {
        signal: query?.signal,
      });

      return requireProfile(payload);
    },
  };
}
