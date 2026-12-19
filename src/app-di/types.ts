import type { GetCategories } from '@/features/catalog/domain/usecases';
import type {
  GetFeaturedProduct,
  GetProductDetail,
  GetSimilarProducts,
} from '@/features/product/domain/usecases';

export type Container = {
  getFeaturedProduct: GetFeaturedProduct;
  getProductDetail: GetProductDetail;
  getSimilarProducts: GetSimilarProducts;
  getCategories: GetCategories;
};
