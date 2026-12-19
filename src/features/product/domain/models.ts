export type Money = {
  amount: number;
  currency: string;
  compareAt: number | null;
};

export type ProductImage = {
  base: string;
  width: number;
  height: number;
  alt: string;
};

export type ProductCard = {
  id: string;
  title: string;
  brand: string;
  categoryId: string;
  price: Money;
  image: ProductImage;
};

export type Size = {
  code: string;
  label: string;
  inStock: boolean;
};

export type ColorVariant = {
  name: string;
  hex: string;
  productId: string;
};

export type ProductDescription = {
  summary: string;
  highlights: string[];
};

export type Product = ProductCard & {
  sizes: Size[];
  colors: ColorVariant[];
  description: ProductDescription;
  updatedAt: string;
};

export type Page<T> = {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type Category = {
  id: string;
  label: string;
};

export type ProductPreview = {
  id: string;
  title: string;
  price: Money;
  image: ProductImage;
};

export function createPage<T>(items: T[], nextCursor: string | null, hasMore: boolean): Page<T> {
  return { items, nextCursor, hasMore };
}

export function hasSelectableSizes(product: Product): boolean {
  return product.sizes.length > 0;
}

export function isSizeInStock(size: Size): boolean {
  return size.inStock;
}
