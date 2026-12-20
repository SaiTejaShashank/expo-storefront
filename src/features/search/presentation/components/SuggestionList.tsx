import { useCallback } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { InlineError, makeStyles, useTheme } from '@ds';

import type { ProductCard } from '@/features/product/domain/models';

import { SuggestionRow } from './SuggestionRow';

export type SuggestionListProps = {
  products: readonly ProductCard[];
  onPress: (id: string) => void;
  onEndReached?: () => void;
  loadingMore?: boolean;
  loadingLabel?: string;
  loadMoreError?: string;
  retryLabel?: string;
  onRetry?: () => void;
};

const useStyles = makeStyles((theme) => ({
  footer: {
    minHeight: theme.sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
  },
}));

export function SuggestionList({
  products,
  onPress,
  onEndReached,
  loadingMore = false,
  loadingLabel,
  loadMoreError,
  retryLabel,
  onRetry,
}: SuggestionListProps) {
  const theme = useTheme();
  const styles = useStyles();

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

  const footer =
    loadMoreError && retryLabel && onRetry ? (
      <View style={styles.footer}>
        <InlineError message={loadMoreError} retryLabel={retryLabel} onRetry={onRetry} />
      </View>
    ) : loadingMore ? (
      <View style={styles.footer}>
        <ActivityIndicator color={theme.colors.textPrimary} accessibilityLabel={loadingLabel} />
      </View>
    ) : null;

  return (
    <FlashList
      data={products as ProductCard[]}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      onEndReached={onEndReached}
      onEndReachedThreshold={theme.sizes.endReachedThreshold}
      ListFooterComponent={footer}
    />
  );
}
