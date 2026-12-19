import { AppError } from '@/core/errors/appError';

import { backoffMs, isRetryable, withRetry } from './retry';

describe('retry', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('retries network failures up to the max and then succeeds', async () => {
    jest.useFakeTimers();
    const run = jest
      .fn()
      .mockRejectedValueOnce(new AppError('network', 'offline'))
      .mockRejectedValueOnce(new AppError('timeout', 'slow'))
      .mockResolvedValueOnce('ok');

    const pending = withRetry(run, { random: () => 0, sleep: async () => undefined });

    await expect(pending).resolves.toBe('ok');
    expect(run).toHaveBeenCalledTimes(3);
  });

  it('does not retry 404 or other non-retryable errors', async () => {
    const run = jest.fn().mockRejectedValue(new AppError('notFound', 'missing'));

    await expect(withRetry(run)).rejects.toMatchObject({ code: 'notFound' });
    expect(run).toHaveBeenCalledTimes(1);
    expect(isRetryable(new AppError('parse', 'bad'))).toBe(false);
  });

  it('keeps full jitter within the exponential cap', () => {
    expect(backoffMs(0, 300, () => 0)).toBe(0);
    expect(backoffMs(0, 300, () => 1)).toBe(300);
    expect(backoffMs(1, 300, () => 1)).toBe(600);
    expect(backoffMs(2, 300, () => 0.5)).toBe(600);
  });

  it('honours Retry-After over jitter', () => {
    expect(backoffMs(0, 300, () => 1, 2000)).toBe(2000);
  });

  it('stops retrying when the request is aborted', async () => {
    const controller = new AbortController();
    const run = jest.fn().mockRejectedValue(new AppError('network', 'offline'));
    const pending = withRetry(run, {
      signal: controller.signal,
      sleep: async (_ms, signal) => {
        controller.abort();
        if (signal?.aborted) {
          throw new AppError('cancelled', 'Request cancelled');
        }
      },
    });

    await expect(pending).rejects.toMatchObject({ code: 'cancelled' });
    expect(run).toHaveBeenCalledTimes(1);
  });
});
