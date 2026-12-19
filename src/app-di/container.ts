import { analytics } from '@/core/analytics/analytics';
import { env } from '@/core/config/env';
import { LocalDefaultsProvider } from '@/core/remote-config/provider';
import { createMockCatalogDataSource } from '@/features/catalog/data/mock/mockDataSource';
import { createGetCategories } from '@/features/catalog/domain/usecases';
import { createMockProductDataSource } from '@/features/product/data/mock/mockDataSource';
import { createProductRepository } from '@/features/product/data/repository';
import {
  createGetFeaturedProduct,
  createGetProductDetail,
  createGetSimilarProducts,
} from '@/features/product/domain/usecases';

import type { Container } from './types';

function createProductSource() {
  if (env.dataSource === 'api') {
    throw new Error('Remote product data source is not available in this step.');
  }

  return createMockProductDataSource();
}

export function createContainer(overrides: Partial<Container> = {}): Container {
  const productRepository = createProductRepository(createProductSource());
  const catalogRepository = createMockCatalogDataSource();

  return {
    getFeaturedProduct: createGetFeaturedProduct(productRepository),
    getProductDetail: createGetProductDetail(productRepository),
    getSimilarProducts: createGetSimilarProducts(productRepository),
    getCategories: createGetCategories(catalogRepository),
    remoteConfig: new LocalDefaultsProvider(),
    analytics,
    ...overrides,
  };
}

export const container: Container = createContainer();
