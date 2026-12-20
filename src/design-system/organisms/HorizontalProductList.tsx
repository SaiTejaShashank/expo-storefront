import { useCallback } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { InlineError } from '../molecules/StateView';
import { makeStyles, useTheme } from '../theme';
import { ProductCard, type ProductCardModel } from './ProductCard';
import { productItemType, productKeyExtractor } from './listContract';

export type HorizontalProductListProps = {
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
    width: theme.sizes.railItem,
    marginRight: theme.spacing.sm,
  },
  footer: {
    minWidth: theme.sizes.hitTarget,
    minHeight: theme.sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
}));

export function HorizontalProductList({
  products,
  onPress,
  onEndReached,
  loadingMore = false,
  loadingLabel,
  loadMoreError,
  retryLabel,
  onRetry,
}: HorizontalProductListProps) {
  const theme = useTheme();
  const styles = useStyles();

  const renderItem = useCallback(
    ({ item }: { item: ProductCardModel }) => (
      <View style={styles.item}>
        <ProductCard product={item} width={theme.sizes.railItem} variant="rail" onPress={onPress} />
      </View>
    ),
    [onPress, styles.item, theme.sizes.railItem],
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
      horizontal
      data={products as ProductCardModel[]}
      renderItem={renderItem}
      keyExtractor={productKeyExtractor}
      getItemType={productItemType}
      drawDistance={theme.sizes.listDrawDistance}
      onEndReached={onEndReached}
      onEndReachedThreshold={theme.sizes.endReachedThreshold}
      ListFooterComponent={footer}
    />
  );
}
