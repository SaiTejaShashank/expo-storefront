import type {
  ColorVariant,
  Money,
  Page,
  Product,
  ProductCard,
  ProductImage,
  Size,
} from '../domain/models';
import type {
  ColorDto,
  ImageDto,
  MoneyDto,
  PageDto,
  ProductCardDto,
  ProductDetailDto,
  SizeDto,
} from './dto';

function hasUrl(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function mapMoney(dto: MoneyDto): Money {
  return {
    amount: dto.amount,
    currency: dto.currency,
    compareAt: dto.compareAt ?? null,
  };
}

export function mapImage(dto: ImageDto | undefined): ProductImage | undefined {
  if (!dto || !hasUrl(dto.base)) {
    return undefined;
  }

  return {
    base: dto.base.trim(),
    width: dto.width,
    height: dto.height,
    alt: dto.alt,
  };
}

export function mapSize(dto: SizeDto): Size {
  return {
    code: dto.code,
    label: dto.label,
    inStock: dto.inStock,
  };
}

export function mapColor(dto: ColorDto): ColorVariant {
  return {
    name: dto.name,
    hex: dto.hex,
    productId: dto.productId,
  };
}

export function mapProductCard(dto: ProductCardDto): ProductCard | undefined {
  const image = mapImage(dto.image);

  if (!image) {
    return undefined;
  }

  return {
    id: dto.id,
    title: dto.title,
    brand: dto.brand,
    categoryId: dto.categoryId,
    price: mapMoney(dto.price),
    image,
  };
}

export function mapProduct(dto: ProductDetailDto): Product | undefined {
  const card = mapProductCard(dto);

  if (!card) {
    return undefined;
  }

  return {
    ...card,
    sizes: (dto.sizes ?? []).map(mapSize),
    colors: (dto.colors ?? []).map(mapColor),
    description: {
      summary: dto.description?.summary ?? '',
      highlights: dto.description?.highlights ?? [],
    },
    updatedAt: dto.updatedAt,
  };
}

export function mapSimilarProducts(
  items: readonly ProductCardDto[],
  currentProductId: string,
): ProductCard[] {
  return items
    .filter((item) => item.id !== currentProductId)
    .map(mapProductCard)
    .filter((item): item is ProductCard => item !== undefined);
}

export function mapPage<T>(items: T[], page: PageDto): Page<T> {
  return {
    items,
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  };
}
