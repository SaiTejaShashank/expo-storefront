import type { Category } from '@/features/catalog/domain/models';
import type { ProductCard } from '@/features/product/domain/models';

export type SearchStatus = 'idle' | 'loading' | 'content' | 'empty' | 'error';
export type SearchPageStatus = 'idle' | 'loadingMore' | 'pageError';
export type SearchMode = 'suggest' | 'results';

export type SearchState = {
  input: string;
  query: string;
  category: string | null;
  mode: SearchMode;
  status: SearchStatus;
  items: ProductCard[];
  nextCursor: string | null;
  hasMore: boolean;
  pageStatus: SearchPageStatus;
  categories: Category[];
};

export type SearchAction =
  | { type: 'inputChanged'; input: string }
  | { type: 'queryCommitted'; query: string; mode: SearchMode }
  | { type: 'submitted' }
  | { type: 'categorySelected'; category: string | null }
  | { type: 'loadStart' }
  | {
      type: 'loadSuccess';
      items: ProductCard[];
      nextCursor: string | null;
      hasMore: boolean;
    }
  | { type: 'loadEmpty' }
  | { type: 'loadError' }
  | { type: 'loadMoreStart' }
  | {
      type: 'loadMoreSuccess';
      items: ProductCard[];
      nextCursor: string | null;
      hasMore: boolean;
    }
  | { type: 'loadMoreError' }
  | { type: 'idle' }
  | { type: 'categoriesLoaded'; categories: Category[] };

export function createInitialSearchState(args: { q?: string; category?: string }): SearchState {
  const input = args.q ?? '';
  const category = args.category?.trim() || null;
  const query = input;
  const hasBrowse = Boolean(category) || query.trim().length > 0;

  return {
    input,
    query,
    category,
    mode: hasBrowse ? 'results' : 'suggest',
    status: hasBrowse ? 'loading' : 'idle',
    items: [],
    nextCursor: null,
    hasMore: false,
    pageStatus: 'idle',
    categories: [],
  };
}

export function searchReducer(state: SearchState, action: SearchAction): SearchState {
  switch (action.type) {
    case 'inputChanged':
      return { ...state, input: action.input };
    case 'queryCommitted':
      return {
        ...state,
        query: action.query,
        mode: action.mode,
        status: 'loading',
        pageStatus: 'idle',
      };
    case 'submitted':
      return { ...state, mode: 'results' };
    case 'categorySelected':
      return {
        ...state,
        category: action.category,
        mode: 'results',
        status: 'loading',
        pageStatus: 'idle',
      };
    case 'loadStart':
      return { ...state, status: 'loading', pageStatus: 'idle' };
    case 'loadSuccess':
      return {
        ...state,
        status: 'content',
        items: action.items,
        nextCursor: action.nextCursor,
        hasMore: action.hasMore,
        pageStatus: 'idle',
      };
    case 'loadEmpty':
      return {
        ...state,
        status: 'empty',
        items: [],
        nextCursor: null,
        hasMore: false,
        pageStatus: 'idle',
      };
    case 'loadError':
      return {
        ...state,
        status: 'error',
        items: [],
        nextCursor: null,
        hasMore: false,
        pageStatus: 'idle',
      };
    case 'loadMoreStart':
      return { ...state, pageStatus: 'loadingMore' };
    case 'loadMoreSuccess':
      return {
        ...state,
        items: action.items,
        nextCursor: action.nextCursor,
        hasMore: action.hasMore,
        pageStatus: 'idle',
      };
    case 'loadMoreError':
      return { ...state, pageStatus: 'pageError' };
    case 'idle':
      return {
        ...state,
        query: '',
        mode: 'suggest',
        status: 'idle',
        items: [],
        nextCursor: null,
        hasMore: false,
        pageStatus: 'idle',
      };
    case 'categoriesLoaded':
      return { ...state, categories: action.categories };
    default:
      return state;
  }
}
