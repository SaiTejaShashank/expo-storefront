import type { ProductCard } from '@/features/product/domain/models';

export type SearchStatus = 'idle' | 'loading' | 'content' | 'empty' | 'error';
export type SearchPageStatus = 'idle' | 'loadingMore' | 'pageError';
export type SearchMode = 'suggest' | 'results';

export type SearchState = {
  input: string;
  query: string;
  mode: SearchMode;
  status: SearchStatus;
  items: ProductCard[];
  nextCursor: string | null;
  hasMore: boolean;
  pageStatus: SearchPageStatus;
};

export type SearchAction =
  | { type: 'inputChanged'; input: string }
  | { type: 'queryCommitted'; query: string; mode: SearchMode }
  | { type: 'submitted' }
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
  | { type: 'idle' };

export function createInitialSearchState(args: { q?: string }): SearchState {
  const input = args.q ?? '';
  const query = input;
  const hasQuery = query.trim().length > 0;

  return {
    input,
    query,
    mode: hasQuery ? 'results' : 'suggest',
    status: hasQuery ? 'loading' : 'idle',
    items: [],
    nextCursor: null,
    hasMore: false,
    pageStatus: 'idle',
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
    default:
      return state;
  }
}
