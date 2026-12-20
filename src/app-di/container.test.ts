import { createContainer } from './container';

describe('createContainer', () => {
  it('builds mock product and catalog use cases', async () => {
    const container = createContainer();

    await expect(container.getFeaturedProduct()).resolves.toMatchObject({ id: 'tiger-tee-red' });
    await expect(container.getCategories()).resolves.toHaveLength(5);
    await expect(container.searchProducts({ q: 'tiger' })).resolves.toMatchObject({
      items: expect.arrayContaining([expect.objectContaining({ id: 'tiger-tee-red' })]),
    });
    await expect(container.getCurrentUserProfile(1)).resolves.toMatchObject({
      id: 1,
      name: 'Rick Sanchez',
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

  it('keeps mock sources when the data source is mock', async () => {
    const container = createContainer(
      {},
      {
        dataSource: 'mock',
        apiBaseUrl: 'https://api.example.test',
        remoteConfigSource: 'defaults',
        analyticsSink: 'console',
        crashSink: 'console',
      },
    );

    await expect(container.getFeaturedProduct()).resolves.toMatchObject({ id: 'tiger-tee-red' });
    await expect(container.getCurrentUserProfile(1)).resolves.toMatchObject({ id: 1 });
  });

  it('selects remote sources when the data source is api', () => {
    expect(() =>
      createContainer(
        {},
        {
          dataSource: 'api',
          apiBaseUrl: 'https://api.example.test',
          remoteConfigSource: 'defaults',
          analyticsSink: 'console',
          crashSink: 'console',
        },
      ),
    ).not.toThrow();
  });
});
