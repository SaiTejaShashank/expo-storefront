import type { RootState } from '@/core/store/rootReducer';

export function selectBagLines(state: RootState) {
  return state.bag.lines;
}

export function selectBagCount(state: RootState) {
  return state.bag.lines.reduce((total, line) => total + line.qty, 0);
}

export function selectBagLineQty(state: RootState, productId: string, size: string) {
  return (
    state.bag.lines.find((line) => line.productId === productId && line.size === size)?.qty ?? 0
  );
}
