export type MoneyDto = {
  amount: number;
  currency: string;
  compareAt: number | null;
};

export type ImageDto = {
  base: string;
  width: number;
  height: number;
  alt: string;
};

export type ProductCardDto = {
  id: string;
  title: string;
  brand: string;
  categoryId: string;
  price: MoneyDto;
  image: ImageDto;
};

export type SizeDto = {
  code: string;
  label: string;
  inStock: boolean;
};

export type ColorDto = {
  name: string;
  hex: string;
  productId: string;
};

export type ProductDescriptionDto = {
  summary: string;
  highlights: string[];
};

export type ProductDetailDto = ProductCardDto & {
  sizes: SizeDto[];
  colors: ColorDto[];
  description: ProductDescriptionDto;
  updatedAt: string;
};

export type PageDto = {
  nextCursor: string | null;
  hasMore: boolean;
  limit: number;
};

export type DataEnvelopeDto<T> = {
  data: T;
};

export type PageEnvelopeDto<T> = {
  data: T;
  page: PageDto;
};

export type ErrorEnvelopeDto = {
  error: {
    code: string;
    message: string;
  };
};
