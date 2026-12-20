import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type BagLine = {
  productId: string;
  size: string;
  qty: number;
};

export type BagState = {
  lines: BagLine[];
};

const initialState: BagState = {
  lines: [],
};

const bagSlice = createSlice({
  name: 'bag',
  initialState,
  reducers: {
    hydrateBag(state, action: PayloadAction<BagLine[]>) {
      state.lines = action.payload;
    },
    addBagLine(state, action: PayloadAction<{ productId: string; size: string }>) {
      const existing = state.lines.find(
        (line) => line.productId === action.payload.productId && line.size === action.payload.size,
      );

      if (existing) {
        existing.qty += 1;
        return;
      }

      state.lines.push({ ...action.payload, qty: 1 });
    },
    removeBagLine(state, action: PayloadAction<{ productId: string; size: string }>) {
      const index = state.lines.findIndex(
        (line) => line.productId === action.payload.productId && line.size === action.payload.size,
      );

      if (index < 0) {
        return;
      }

      const line = state.lines[index];

      if (!line) {
        return;
      }

      if (line.qty <= 1) {
        state.lines.splice(index, 1);
        return;
      }

      line.qty -= 1;
    },
  },
});

export const { hydrateBag, addBagLine, removeBagLine } = bagSlice.actions;
export const bagReducer = bagSlice.reducer;
