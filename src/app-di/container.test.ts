import { createContainer } from './container';

describe('createContainer', () => {
  it('builds mock product and catalog use cases', async () => {
    const container = createContainer();

    await expect(container.getFeaturedProduct()).resolves.toMatchObject({ id: 'tiger-tee-red' });
    await expect(container.getCategories()).resolves.toHaveLength(5);
    await expect(container.searchProducts({ q: 'tiger' })).resolves.toMatchObject({
      items: expect.arrayContaining([expect.objectContaining({ id: 'tiger-tee-red' })]),
    });
  });

  it('lets tests replace a use case with a fake', async () => {
    const container = createContainer({
      getFeaturedProduct: async () => {
        throw new Error('fake');
      },
    });

    await expect(container.getFeaturedProduct()).rejects.toThrow('fake');
  });
});
