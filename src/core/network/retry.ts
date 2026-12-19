import { AppError, isAppError } from '@/core/errors/appError';

export const MAX_RETRIES = 2;
export const RETRY_BASE_MS = 300;

export type RetryOptions = {
  signal?: AbortSignal;
  maxRetries?: number;
  baseMs?: number;
  random?: () => number;
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
};

export function isRetryable(error: unknown): boolean {
  return (
    isAppError(error) &&
    (error.code === 'network' || error.code === 'timeout' || error.code === 'server')
  );
}

export function backoffMs(
  attempt: number,
  baseMs = RETRY_BASE_MS,
  random: () => number = Math.random,
  retryAfterMs?: number,
): number {
  if (retryAfterMs !== undefined) {
    return retryAfterMs;
  }

  const cap = baseMs * 2 ** attempt;
  return random() * cap;
}

export function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new AppError('cancelled', 'Request cancelled'));
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new AppError('cancelled', 'Request cancelled'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export async function withRetry<T>(run: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const maxRetries = options.maxRetries ?? MAX_RETRIES;
  const sleep = options.sleep ?? wait;
  let attempt = 0;

  while (true) {
    if (options.signal?.aborted) {
      throw new AppError('cancelled', 'Request cancelled');
    }

    try {
      return await run();
    } catch (error) {
      if (!isRetryable(error) || attempt >= maxRetries) {
        throw error;
      }

      const retryAfterMs = isAppError(error) ? error.retryAfterMs : undefined;
      const delay = backoffMs(attempt, options.baseMs, options.random, retryAfterMs);
      await sleep(delay, options.signal);
      attempt += 1;
    }
  }
}
