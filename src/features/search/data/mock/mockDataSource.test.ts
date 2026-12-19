import { AppError } from '@/core/errors/appError';

import { createSearchRepository } from '../repository';
import {
  createMockSearchDataSource,
  resetSearchMockKnob,
  setSearchMockKnob,
} from './mockDataSource';

describe('mock search data source', () => {
  const source = createMockSearchDataSource();
  const repository = createSearchRepository(source);

  afterEach(() => {
    resetSearchMockKnob();
  });

  it('filters the index by query against searchText, title and brand', async () => {
    const page = await repository.search({ q: 'Tiger' });

    expect(page.items.length).toBeGreaterThan(0);
    expect(page.items.every((item) => item.title.toLowerCase().includes('tiger'))).toBe(true);
  });

  it('filters by category and paginates with a cursor', async () => {
    const first = await repository.search({ category: 'men', limit: 4 });
    const second = await repository.search({
      category: 'men',
      cursor: first.nextCursor,
      limit: 4,
    });

    expect(first.items).toHaveLength(4);
    expect(first.items.every((item) => item.categoryId === 'men')).toBe(true);
    expect(first.hasMore).toBe(true);
    expect(second.items.every((item) => item.categoryId === 'men')).toBe(true);
    expect(second.items.some((item) => first.items.some((seen) => seen.id === item.id))).toBe(
      false,
    );
  });

  it('returns an empty page when nothing matches', async () => {
    const page = await repository.search({ q: 'zzzz-no-match' });

    expect(page.items).toEqual([]);
    expect(page.hasMore).toBe(false);
    expect(page.nextCursor).toBeNull();
  });

  it('fails search when the mock knob is set to error', async () => {
    setSearchMockKnob({ search: 'error' });

    await expect(repository.search({ q: 'tiger' })).rejects.toBeInstanceOf(AppError);
  });

  it('fails only later pages when the pageError knob is set', async () => {
    setSearchMockKnob({ search: 'pageError' });

    await expect(repository.search({ category: 'men', limit: 4 })).resolves.toMatchObject({
      hasMore: true,
    });
    await expect(
      repository.search({ category: 'men', cursor: '4', limit: 4 }),
    ).rejects.toMatchObject({
      code: 'server',
    });
  });

  it('aborts a request when the signal is already cancelled', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      repository.search({ q: 'tiger', signal: controller.signal }),
    ).rejects.toMatchObject({
      code: 'cancelled',
    });
  });
});
