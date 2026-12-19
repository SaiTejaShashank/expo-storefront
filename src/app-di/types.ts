import type { Analytics } from '@/core/analytics/analytics';
import type { RemoteConfigProvider } from '@/core/remote-config/provider';
import type { GetCategories } from '@/features/catalog/domain/usecases';
import type {
  GetFeaturedProduct,
  GetProductDetail,
  GetSimilarProducts,
} from '@/features/product/domain/usecases';
import type { SearchProducts } from '@/features/search/domain/usecases';

export type Container = {
  getFeaturedProduct: GetFeaturedProduct;
  getProductDetail: GetProductDetail;
  getSimilarProducts: GetSimilarProducts;
  getCategories: GetCategories;
  searchProducts: SearchProducts;
  remoteConfig: RemoteConfigProvider;
  analytics: Analytics;
};
