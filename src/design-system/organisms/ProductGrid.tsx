import { useCallback } from 'react';
import { ActivityIndicator, View, useWindowDimensions } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { InlineError } from '../molecules/StateView';
import { makeStyles, useTheme } from '../theme';
import { ProductCard, type ProductCardModel } from './ProductCard';
import { productItemType, productKeyExtractor } from './listContract';

export type ProductGridProps = {
  products: readonly ProductCardModel[];
  onPress: (id: string) => void;
  onEndReached: () => void;
  loadingMore?: boolean;
  loadingLabel?: string;
  loadMoreError?: string;
  retryLabel?: string;
  onRetry?: () => void;
};

const useStyles = makeStyles((theme) => ({
  item: {
    flex: 1,
    padding: theme.spacing.xs,
  },
  footer: {
    minHeight: theme.sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
  },
}));

export function ProductGrid({
  products,
  onPress,
  onEndReached,
  loadingMore = false,
  loadingLabel,
  loadMoreError,
  retryLabel,
  onRetry,
}: ProductGridProps) {
  const theme = useTheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const itemWidth = width / theme.sizes.gridColumns - theme.spacing.xs * 2;

  const renderItem = useCallback(
    ({ item }: { item: ProductCardModel }) => (
      <View style={styles.item}>
        <ProductCard product={item} width={itemWidth} variant="grid" onPress={onPress} />
      </View>
    ),
    [itemWidth, onPress, styles.item],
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
      data={products as ProductCardModel[]}
      renderItem={renderItem}
      keyExtractor={productKeyExtractor}
      getItemType={productItemType}
      numColumns={theme.sizes.gridColumns}
      drawDistance={theme.sizes.listDrawDistance}
      onEndReached={onEndReached}
      onEndReachedThreshold={theme.sizes.endReachedThreshold}
      ListFooterComponent={footer}
    />
  );
}
