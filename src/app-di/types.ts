import type { Analytics } from '@/core/analytics/analytics';
import type { CrashReporter } from '@/core/crash/crashReporter';
import type { RemoteConfigProvider } from '@/core/remote-config/provider';
import type { UserProfile } from '@/features/account/domain/models';
import type { GetCurrentUserProfile } from '@/features/account/domain/usecases';
import type { GetCategories } from '@/features/catalog/domain/usecases';
import type { Product } from '@/features/product/domain/models';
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
  peekProductDetail: (productId?: string) => Product | undefined;
  getCategories: GetCategories;
  searchProducts: SearchProducts;
  getCurrentUserProfile: GetCurrentUserProfile;
  peekAccountProfile: (profileId: number) => UserProfile | undefined;
  remoteConfig: RemoteConfigProvider;
  analytics: Analytics;
  crashReporter: CrashReporter;
};
