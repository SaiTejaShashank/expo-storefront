import type { Category } from '@/features/catalog/domain/models';
import type { SectionConfig } from '@/core/remote-config/schema';

import type { Product, ProductCard, ProductPreview } from '../../domain/models';

export type DetailStatus = 'preview' | 'skeleton' | 'error' | 'notFound' | 'content';
export type SimilarStatus =
  'idle' | 'skeleton' | 'content' | 'hidden' | 'loadingMore' | 'pageError';

export type SimilarState = {
  status: SimilarStatus;
  items: ProductCard[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ProductDetailState = {
  status: DetailStatus;
  preview: ProductPreview | null;
  product: Product | null;
  priceRefreshing: boolean;
  selectedSize: string | null;
  categories: Category[];
  categoryTabs: Category[];
  similar: SimilarState;
  sections: SectionConfig[];
  bagCount: number;
  inBag: boolean;
  toast: string | null;
  toastKey: number;
  addToBagVariant: string;
};

export type ProductDetailAction =
  | { type: 'loadStart'; preview: ProductPreview | null }
  | { type: 'detailSuccess'; product: Product }
  | { type: 'detailError' }
  | { type: 'detailNotFound' }
  | { type: 'categoriesLoaded'; categories: Category[] }
  | { type: 'similarStart' }
  | { type: 'similarSuccess'; items: ProductCard[]; nextCursor: string | null; hasMore: boolean }
  | { type: 'similarHide' }
  | { type: 'similarLoadMore' }
  | { type: 'similarPageError' }
  | { type: 'selectSize'; code: string }
  | { type: 'addToBag' }
  | { type: 'clearToast' };

export function createInitialState(
  preview: ProductPreview | null,
  sections: SectionConfig[],
): ProductDetailState {
  return {
    status: preview ? 'preview' : 'skeleton',
    preview,
    product: null,
    priceRefreshing: false,
    selectedSize: null,
    categories: [],
    categoryTabs: [],
    similar: {
      status: 'idle',
      items: [],
      nextCursor: null,
      hasMore: false,
    },
    sections,
    bagCount: 0,
    inBag: false,
    toast: null,
    toastKey: 0,
    addToBagVariant: 'inline',
  };
}

export function productDetailReducer(
  state: ProductDetailState,
  action: ProductDetailAction,
): ProductDetailState {
  switch (action.type) {
    case 'loadStart':
      return {
        ...createInitialState(action.preview, state.sections),
        categories: state.categories,
        bagCount: state.bagCount,
      };
    case 'detailSuccess':
      return {
        ...state,
        status: 'content',
        product: action.product,
        selectedSize: null,
        similar: { status: 'idle', items: [], nextCursor: null, hasMore: false },
      };
    case 'detailError':
      return { ...state, status: 'error', product: null };
    case 'detailNotFound':
      return { ...state, status: 'notFound', product: null };
    case 'categoriesLoaded':
      return { ...state, categories: action.categories };
    case 'similarStart':
      return {
        ...state,
        similar: { ...state.similar, status: 'skeleton' },
      };
    case 'similarSuccess':
      return {
        ...state,
        similar: {
          status: 'content',
          items: action.items,
          nextCursor: action.nextCursor,
          hasMore: action.hasMore,
        },
      };
    case 'similarHide':
      return {
        ...state,
        similar: { status: 'hidden', items: [], nextCursor: null, hasMore: false },
      };
    case 'similarLoadMore':
      return {
        ...state,
        similar: { ...state.similar, status: 'loadingMore' },
      };
    case 'similarPageError':
      return {
        ...state,
        similar: { ...state.similar, status: 'pageError' },
      };
    case 'selectSize':
      return { ...state, selectedSize: action.code };
    case 'addToBag':
      return { ...state, bagCount: state.bagCount + 1, toast: 'added' };
    case 'clearToast':
      return { ...state, toast: null };
    default:
      return state;
  }
}
