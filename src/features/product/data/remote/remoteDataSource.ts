import { AppError } from '@/core/errors/appError';
import type { ApiClient } from '@/core/network/apiClient';

import type { Product, ProductCard, ProductImage } from '../../domain/models';
import type { ProductQuery, ProductRepository } from '../../domain/repository';
import type { DataEnvelopeDto, PageEnvelopeDto, ProductCardDto, ProductDetailDto } from '../dto';
import { mapPage, mapProduct, mapSimilarProducts } from '../mappers';

function withHost(image: ProductImage, apiBaseUrl: string): ProductImage {
  if (!apiBaseUrl || image.base.startsWith('http')) {
    return image;
  }

  return { ...image, base: `${apiBaseUrl}${image.base}` };
}

function requireProduct(dto: ProductDetailDto | undefined, apiBaseUrl: string): Product {
  const product = dto ? mapProduct(dto) : undefined;

  if (!product) {
    throw new AppError('parse', 'Product payload could not be mapped');
  }

  return { ...product, image: withHost(product.image, apiBaseUrl) };
}

function similarPath(productId: string, cursor: string | null): string {
  const page = !cursor || cursor === 'start' ? 'start' : cursor;
  return `/v1/products/${productId}/similar/${page}.json`;
}

export function createRemoteProductDataSource(
  client: ApiClient,
  apiBaseUrl: string,
): ProductRepository {
  return {
    async getFeatured(query?: ProductQuery) {
      const payload = await client.get<DataEnvelopeDto<ProductDetailDto>>(
        '/v1/products/featured.json',
        { signal: query?.signal },
      );
      return requireProduct(payload.data, apiBaseUrl);
    },
    async getProduct(id, query?: ProductQuery) {
      const payload = await client.get<DataEnvelopeDto<ProductDetailDto>>(
        `/v1/products/${id}.json`,
        { signal: query?.signal },
      );
      return requireProduct(payload.data, apiBaseUrl);
    },
    async getSimilar(id, cursor, query?: ProductQuery) {
      const payload = await client.get<PageEnvelopeDto<ProductCardDto[]>>(similarPath(id, cursor), {
        signal: query?.signal,
      });

      if (!Array.isArray(payload.data) || !payload.page) {
        throw new AppError('parse', 'Similar products payload could not be mapped');
      }

      const items = mapSimilarProducts(payload.data, id).map((card: ProductCard) => ({
        ...card,
        image: withHost(card.image, apiBaseUrl),
      }));

      return mapPage(items, payload.page);
    },
  };
}
