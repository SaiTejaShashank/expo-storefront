import { isAxiosError } from 'axios';

import { AppError, isAppError } from '@/core/errors/appError';

type ErrorEnvelope = {
  error?: {
    message?: string;
  };
};

function retryAfterMs(headers: unknown): number | undefined {
  if (typeof headers !== 'object' || headers === null) {
    return undefined;
  }

  const value =
    'retry-after' in headers
      ? (headers as { 'retry-after'?: unknown })['retry-after']
      : 'Retry-After' in headers
        ? (headers as { 'Retry-After'?: unknown })['Retry-After']
        : undefined;

  if (typeof value !== 'string' && typeof value !== 'number') {
    return undefined;
  }

  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return seconds * 1000;
  }

  return undefined;
}

function messageFromBody(data: unknown, fallback: string): string {
  if (typeof data === 'object' && data !== null && 'error' in data) {
    const message = (data as ErrorEnvelope).error?.message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return fallback;
}

export function mapHttpError(error: unknown): AppError {
  if (isAppError(error)) {
    return error;
  }

  if (isAxiosError(error)) {
    if (error.code === 'ERR_CANCELED') {
      return new AppError('cancelled', 'Request cancelled');
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new AppError('timeout', 'Request timed out');
    }

    if (error.code === 'ERR_NETWORK' || !error.response) {
      return new AppError('network', 'Network request failed');
    }

    const status = error.response.status;

    if (status === 404) {
      return new AppError('notFound', messageFromBody(error.response.data, 'Not found'));
    }

    if (status >= 500 || status === 429) {
      return new AppError(
        'server',
        messageFromBody(error.response.data, 'Server error'),
        retryAfterMs(error.response.headers),
      );
    }

    return new AppError('unknown', messageFromBody(error.response.data, 'Request failed'));
  }

  if (error instanceof SyntaxError) {
    return new AppError('parse', 'Could not parse response');
  }

  return new AppError('unknown', 'Something went wrong');
}
