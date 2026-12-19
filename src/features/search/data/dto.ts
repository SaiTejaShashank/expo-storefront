import type { ProductCardDto } from '@/features/product/data/dto';

export type SearchCardDto = ProductCardDto & {
  searchText: string;
};

export type SearchIndexDto = {
  data: SearchCardDto[];
};
