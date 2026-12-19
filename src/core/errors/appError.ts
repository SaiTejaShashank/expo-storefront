export type AppErrorCode =
  'network' | 'timeout' | 'notFound' | 'server' | 'parse' | 'cancelled' | 'unknown';

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly retryAfterMs?: number;

  constructor(code: AppErrorCode, message: string, retryAfterMs?: number) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.retryAfterMs = retryAfterMs;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
