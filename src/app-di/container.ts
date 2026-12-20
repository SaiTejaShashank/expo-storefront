import { analytics } from '@/core/analytics/analytics';
import { env, type Env } from '@/core/config/env';
import { createApiClient } from '@/core/network/apiClient';
import { LocalDefaultsProvider } from '@/core/remote-config/provider';
import { createMockAccountDataSource } from '@/features/account/data/mock/mockDataSource';
import {
  createRemoteAccountDataSource,
  RICK_AND_MORTY_URL,
} from '@/features/account/data/remote/remoteDataSource';
import { createAccountRepository } from '@/features/account/data/repository';
import type { AccountRepository } from '@/features/account/domain/repository';
import { createGetCurrentUserProfile } from '@/features/account/domain/usecases';
import { createMockCatalogDataSource } from '@/features/catalog/data/mock/mockDataSource';
import { createRemoteCatalogDataSource } from '@/features/catalog/data/remote/remoteDataSource';
import type { CatalogRepository } from '@/features/catalog/domain/repository';
import { createGetCategories } from '@/features/catalog/domain/usecases';
import { createMockProductDataSource } from '@/features/product/data/mock/mockDataSource';
import { createRemoteProductDataSource } from '@/features/product/data/remote/remoteDataSource';
import { createProductRepository } from '@/features/product/data/repository';
import type { ProductRepository } from '@/features/product/domain/repository';
import {
  createGetFeaturedProduct,
  createGetProductDetail,
  createGetSimilarProducts,
} from '@/features/product/domain/usecases';
import { createMockSearchDataSource } from '@/features/search/data/mock/mockDataSource';
import { createRemoteSearchDataSource } from '@/features/search/data/remote/remoteDataSource';
import { createSearchRepository } from '@/features/search/data/repository';
import type { SearchRepository } from '@/features/search/domain/repository';
import { createSearchProducts } from '@/features/search/domain/usecases';

import type { Container } from './types';

function createSources(runtime: Env): {
  product: ProductRepository;
  catalog: CatalogRepository;
  search: SearchRepository;
  account: AccountRepository;
} {
  if (runtime.dataSource === 'api') {
    const client = createApiClient({ baseURL: runtime.apiBaseUrl });
    const rickAndMortyClient = createApiClient({ baseURL: RICK_AND_MORTY_URL });

    return {
      product: createRemoteProductDataSource(client, runtime.apiBaseUrl),
      catalog: createRemoteCatalogDataSource(client),
      search: createRemoteSearchDataSource(client, runtime.apiBaseUrl),
      account: createRemoteAccountDataSource(rickAndMortyClient),
    };
  }

  return {
    product: createMockProductDataSource(),
    catalog: createMockCatalogDataSource(),
    search: createMockSearchDataSource(),
    account: createMockAccountDataSource(),
  };
}

export function createContainer(overrides: Partial<Container> = {}, runtime: Env = env): Container {
  const sources = createSources(runtime);
  const productRepository = createProductRepository(sources.product, {
    dataSource: runtime.dataSource,
  });
  const searchRepository = createSearchRepository(sources.search);
  const accountRepository = createAccountRepository(sources.account);

  return {
    getFeaturedProduct: createGetFeaturedProduct(productRepository),
    getProductDetail: createGetProductDetail(productRepository),
    getSimilarProducts: createGetSimilarProducts(productRepository),
    peekProductDetail: (productId) =>
      productId ? productRepository.peekDetail(productId) : productRepository.peekFeatured(),
    getCategories: createGetCategories(sources.catalog),
    searchProducts: createSearchProducts(searchRepository),
    getCurrentUserProfile: createGetCurrentUserProfile(accountRepository),
    peekAccountProfile: (profileId) => accountRepository.peekProfile(profileId),
    remoteConfig: new LocalDefaultsProvider(),
    analytics,
    ...overrides,
  };
}

export const container: Container = createContainer();
