import { AppError } from '@/core/errors/appError';

import type { AccountQuery, AccountRepository } from '../../domain/repository';
import type { CharacterDto } from '../dto';
import { mapCharacter } from '../mappers';
import characterOne from './fixtures/character-1.json';
import characterTwo from './fixtures/character-2.json';

const DEV_LATENCY_MS = 250;

type MockKnob = {
  profile: 'ok' | 'error' | 'notFound';
  latencyMs: number;
};

const defaultKnob: MockKnob = {
  profile: 'ok',
  latencyMs:
    typeof __DEV__ !== 'undefined' && __DEV__ && process.env.NODE_ENV !== 'test'
      ? DEV_LATENCY_MS
      : 0,
};

let knob: MockKnob = { ...defaultKnob };

export function setAccountMockKnob(next: Partial<MockKnob>): void {
  knob = { ...knob, ...next };
}

export function resetAccountMockKnob(): void {
  knob = { ...defaultKnob };
}

const fixtures: Record<number, CharacterDto> = {
  1: characterOne as CharacterDto,
  2: characterTwo as CharacterDto,
};

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new AppError('cancelled', 'Request cancelled');
  }
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) {
    throwIfAborted(signal);
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new AppError('cancelled', 'Request cancelled'));
    };

    if (signal?.aborted) {
      onAbort();
      return;
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function createMockAccountDataSource(): AccountRepository {
  return {
    async getProfile(id: number, query?: AccountQuery) {
      await delay(knob.latencyMs, query?.signal);

      if (knob.profile === 'error') {
        throw new AppError('server', 'Could not load this profile');
      }

      if (knob.profile === 'notFound') {
        throw new AppError('notFound', 'Character not found');
      }

      const dto = fixtures[id];

      if (!dto) {
        throw new AppError('notFound', 'Character not found');
      }

      const profile = mapCharacter(dto);

      if (!profile) {
        throw new AppError('parse', 'Character payload could not be mapped');
      }

      return profile;
    },
  };
}
