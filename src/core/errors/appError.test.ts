import { AppError, isAppError } from './appError';

describe('AppError', () => {
  it('keeps a typed code', () => {
    const error = new AppError('notFound', 'Product not found');

    expect(error.code).toBe('notFound');
    expect(error.message).toBe('Product not found');
    expect(isAppError(error)).toBe(true);
    expect(isAppError(new Error('plain'))).toBe(false);
  });
});
