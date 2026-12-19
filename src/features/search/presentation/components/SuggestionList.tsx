import { useCallback } from 'react';
import { FlashList } from '@shopify/flash-list';

import type { ProductCard } from '@/features/product/domain/models';

import { SuggestionRow } from './SuggestionRow';

export type SuggestionListProps = {
  products: readonly ProductCard[];
  onPress: (id: string) => void;
};

export function SuggestionList({ products, onPress }: SuggestionListProps) {
  const renderItem = useCallback(
    ({ item }: { item: ProductCard }) => (
      <SuggestionRow
        id={item.id}
        title={item.title}
        accessibilityLabel={item.title}
        onPress={onPress}
      />
    ),
    [onPress],
  );

  return (
    <FlashList
      data={products as ProductCard[]}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
    />
  );
}
