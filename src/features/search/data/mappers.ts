import { mapPage, mapProductCard } from '@/features/product/data/mappers';
import type { Page, ProductCard } from '@/features/product/domain/models';
import type { PageDto } from '@/features/product/data/dto';

import type { SearchCardDto } from './dto';

export function mapSearchCard(dto: SearchCardDto): ProductCard | undefined {
  return mapProductCard(dto);
}

export function mapSearchCards(items: readonly SearchCardDto[]): ProductCard[] {
  return items.map(mapSearchCard).filter((item): item is ProductCard => item !== undefined);
}

export function mapSearchPage(items: readonly SearchCardDto[], page: PageDto): Page<ProductCard> {
  return mapPage(mapSearchCards(items), page);
}
