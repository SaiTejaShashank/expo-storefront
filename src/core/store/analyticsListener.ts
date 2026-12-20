import type { ListenerMiddlewareInstance } from '@reduxjs/toolkit';

import type { Analytics } from '@/core/analytics/analytics';
import { addBagLine, removeBagLine } from '@/features/bag/store/bagSlice';
import { sizeSelected } from '@/features/product/store/productSlice';

import type { RootState } from './rootReducer';

export function startProductAnalytics(
  listener: ListenerMiddlewareInstance<RootState>,
  analytics: Analytics,
): void {
  listener.startListening({
    actionCreator: sizeSelected,
    effect: (action) => {
      analytics.track({
        name: 'size_select',
        productId: action.payload.productId,
        size: action.payload.size,
      });
    },
  });

  listener.startListening({
    actionCreator: addBagLine,
    effect: (action) => {
      analytics.track({
        name: 'add_to_bag',
        productId: action.payload.productId,
        size: action.payload.size,
      });
    },
  });

  listener.startListening({
    actionCreator: removeBagLine,
    effect: (action) => {
      analytics.track({
        name: 'remove_from_bag',
        productId: action.payload.productId,
        size: action.payload.size,
      });
    },
  });
}
