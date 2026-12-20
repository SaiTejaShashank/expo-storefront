import { createMockCatalogDataSource } from './mockDataSource';

describe('mock catalog data source', () => {
  it('returns the category fixture', async () => {
    const source = createMockCatalogDataSource();

    await expect(source.getCategories()).resolves.toEqual([
      { id: 'men', label: 'MEN' },
      { id: 'women', label: 'WOMEN' },
      { id: 'kids', label: 'KIDS' },
      { id: 'ftw', label: 'FTW' },
      { id: 'accessories', label: 'ACCESSORIES' },
    ]);
  });

  it('aborts a request when the signal is already cancelled', async () => {
    const source = createMockCatalogDataSource();
    const controller = new AbortController();
    controller.abort();

    await expect(source.getCategories({ signal: controller.signal })).rejects.toMatchObject({
      code: 'cancelled',
    });
  });
});
