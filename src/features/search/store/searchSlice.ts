import { createSlice } from '@reduxjs/toolkit';

import { searchCacheKey } from './searchKeys';
import { fetchSearchResults } from './searchThunks';

export type SearchRequestStatus = 'idle' | 'loading' | 'content' | 'empty' | 'error';
export type SearchPageStatus = 'idle' | 'loadingMore' | 'pageError';

export type SearchQueryState = {
  ids: string[];
  nextCursor: string | null;
  hasMore: boolean;
  status: SearchRequestStatus;
  pageStatus: SearchPageStatus;
  requestId: string | null;
};

export type SearchState = {
  queries: Record<string, SearchQueryState>;
};

const EMPTY_QUERY: SearchQueryState = {
  ids: [],
  nextCursor: null,
  hasMore: false,
  status: 'idle',
  pageStatus: 'idle',
  requestId: null,
};

const initialState: SearchState = {
  queries: {},
};

export function selectSearchQuery(
  state: SearchState,
  q: string,
  category?: string | null,
): SearchQueryState {
  return state.queries[searchCacheKey(q, category)] ?? EMPTY_QUERY;
}

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSearchResults.pending, (state, action) => {
        const key = searchCacheKey(action.meta.arg.q, action.meta.arg.category);
        const current = state.queries[key] ?? EMPTY_QUERY;
        state.queries[key] = {
          ...current,
          status: action.meta.arg.mode === 'first' ? 'loading' : current.status,
          pageStatus: action.meta.arg.mode === 'more' ? 'loadingMore' : 'idle',
          requestId: action.meta.requestId,
        };
      })
      .addCase(fetchSearchResults.fulfilled, (state, action) => {
        const key = searchCacheKey(action.meta.arg.q, action.meta.arg.category);
        const current = state.queries[key];

        if (!current || current.requestId !== action.meta.requestId) {
          return;
        }

        const incomingIds = action.payload.items.map((item) => item.id);
        const ids =
          action.meta.arg.mode === 'more' ? [...current.ids, ...incomingIds] : incomingIds;

        state.queries[key] = {
          ids,
          nextCursor: action.payload.nextCursor,
          hasMore: action.payload.hasMore,
          status: ids.length === 0 ? 'empty' : 'content',
          pageStatus: 'idle',
          requestId: action.meta.requestId,
        };
      })
      .addCase(fetchSearchResults.rejected, (state, action) => {
        const key = searchCacheKey(action.meta.arg.q, action.meta.arg.category);
        const current = state.queries[key];

        if (!current || current.requestId !== action.meta.requestId) {
          return;
        }

        if (action.meta.aborted || action.payload?.code === 'cancelled') {
          state.queries[key] = {
            ...current,
            status:
              action.meta.arg.mode === 'first' && current.status === 'loading'
                ? 'idle'
                : current.status,
            pageStatus: 'idle',
          };
          return;
        }

        if (action.meta.arg.mode === 'first') {
          state.queries[key] = {
            ...EMPTY_QUERY,
            status: 'error',
            requestId: action.meta.requestId,
          };
          return;
        }

        state.queries[key] = {
          ...current,
          pageStatus: 'pageError',
        };
      });
  },
});

export const searchReducer = searchSlice.reducer;
