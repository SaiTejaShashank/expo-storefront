import MockAdapter from 'axios-mock-adapter';

import { createApiClient } from '@/core/network/apiClient';
import { createRemoteProductDataSource } from '@/features/product/data/remote/remoteDataSource';
import { createProductRepository } from '@/features/product/data/repository';
import {
  createGetFeaturedProduct,
  createGetProductDetail,
} from '@/features/product/domain/usecases';

import featuredFixture from '../src/features/product/data/mock/fixtures/featured.json';
import notFoundFixture from '../src/features/product/data/mock/fixtures/not-found.json';

describe('product HTTP integration', () => {
  const client = createApiClient({
    baseURL: 'https://api.example.test',
    timeoutMs: 50,
  });
  const mock = new MockAdapter(client.instance);
  const repository = createProductRepository(
    createRemoteProductDataSource(client, 'https://api.example.test'),
    { dataSource: 'api' },
  );
  const getFeaturedProduct = createGetFeaturedProduct(repository);
  const getProductDetail = createGetProductDetail(repository);

  afterEach(() => {
    mock.reset();
  });

  afterAll(() => {
    mock.restore();
  });

  it('retries a network failure and then returns the featured product', async () => {
    mock
      .onGet('/v1/products/featured.json')
      .networkErrorOnce()
      .onGet('/v1/products/featured.json')
      .reply(200, featuredFixture);

    await expect(getFeaturedProduct()).resolves.toMatchObject({
      id: 'tiger-tee-red',
      image: { base: 'https://api.example.test/images/tiger-tee-red' },
    });
  });

  it('maps a missing product to notFound', async () => {
    mock.onGet('/v1/products/missing-product.json').reply(404, notFoundFixture);

    await expect(getProductDetail('missing-product')).rejects.toMatchObject({
      code: 'notFound',
    });
  });

  it('surfaces an offline error and succeeds on retry', async () => {
    mock.onGet('/v1/products/featured.json').networkError();

    await expect(getFeaturedProduct()).rejects.toMatchObject({
      code: 'network',
    });

    mock.reset();
    mock.onGet('/v1/products/featured.json').reply(200, featuredFixture);

    await expect(getFeaturedProduct()).resolves.toMatchObject({ id: 'tiger-tee-red' });
  });
});
