import type { RootState } from '@/core/store/rootReducer';

export function selectCategories(state: RootState) {
  return state.catalog.categories;
}
