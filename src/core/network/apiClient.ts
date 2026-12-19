import { create, type AxiosInstance } from 'axios';

import { AppError } from '@/core/errors/appError';

import { mapHttpError } from './errors';
import { withRetry } from './retry';

export type ApiClientOptions = {
  baseURL: string;
  timeoutMs?: number;
};

export type ApiGetOptions = {
  signal?: AbortSignal;
};

export type ApiClient = {
  get<T>(path: string, options?: ApiGetOptions): Promise<T>;
  readonly instance: AxiosInstance;
};

const DEFAULT_TIMEOUT_MS = 15000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function createApiClient({
  baseURL,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}: ApiClientOptions): ApiClient {
  const instance = create({
    baseURL,
    timeout: timeoutMs,
    headers: { Accept: 'application/json' },
  });

  instance.interceptors.request.use((config) => {
    if (typeof __DEV__ !== 'undefined' && __DEV__ && process.env.NODE_ENV !== 'test') {
      console.log(`[network] GET ${config.baseURL ?? ''}${config.url ?? ''}`);
    }

    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error: unknown) => Promise.reject(mapHttpError(error)),
  );

  return {
    instance,
    async get<T>(path: string, options?: ApiGetOptions): Promise<T> {
      return withRetry(
        async () => {
          try {
            const response = await instance.get<T>(path, { signal: options?.signal });
            const data = response.data;

            if (!isRecord(data)) {
              throw new AppError('parse', 'Could not parse response');
            }

            return data;
          } catch (error) {
            throw mapHttpError(error);
          }
        },
        {
          signal: options?.signal,
          sleep: process.env.NODE_ENV === 'test' ? async () => undefined : undefined,
        },
      );
    },
  };
}
