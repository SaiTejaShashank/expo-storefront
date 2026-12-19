import { DEFAULT_SEARCH_PAGE_SIZE } from './models';

describe('search domain models', () => {
  it('uses the planned default page size', () => {
    expect(DEFAULT_SEARCH_PAGE_SIZE).toBe(20);
  });
});
