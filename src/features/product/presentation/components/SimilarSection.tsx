import { memo, useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { formatPrice } from '@/core/utils/formatPrice';
import {
  HorizontalProductList,
  SectionTitle,
  Skeleton,
  makeStyles,
  useTheme,
  type ProductCardModel,
} from '@ds';

import type { ProductCard } from '../../domain/models';
import type { SimilarState } from '../viewModels/productDetailReducer';

export type SimilarSectionProps = {
  similar: SimilarState;
  onPress: (product: ProductCard) => void;
  onEndReached: () => void;
  onRetryPage: () => void;
};

const useStyles = makeStyles((theme) => ({
  wrap: {
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  title: {
    paddingHorizontal: theme.spacing.md,
  },
  rail: {
    minHeight: theme.sizes.railItem + theme.spacing.xxxl,
    paddingLeft: theme.spacing.md,
  },
}));

function toCardModel(product: ProductCard): ProductCardModel {
  return {
    id: product.id,
    title: product.title,
    price: formatPrice(product.price.amount, product.price.currency),
    image: product.image,
    alt: product.image.alt,
  };
}

function SimilarSectionComponent({
  similar,
  onPress,
  onEndReached,
  onRetryPage,
}: SimilarSectionProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useStyles();

  const cards = useMemo(() => similar.items.map(toCardModel), [similar.items]);

  const handlePress = useCallback(
    (id: string) => {
      const product = similar.items.find((item) => item.id === id);
      if (product) {
        onPress(product);
      }
    },
    [onPress, similar.items],
  );

  if (similar.status === 'hidden' || similar.status === 'idle') {
    return null;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.title}>
        <SectionTitle>{t('pdp.seeMore')}</SectionTitle>
      </View>
      {similar.status === 'skeleton' ? (
        <View
          style={styles.rail}
          accessible
          accessibilityLabel={t('common.loading')}
          accessibilityRole="progressbar"
          accessibilityState={{ busy: true }}
        >
          <Skeleton
            width={theme.sizes.railItem}
            height={theme.sizes.railItem}
            accessibilityLabel={t('common.loading')}
            accessible={false}
          />
        </View>
      ) : (
        <View style={styles.rail}>
          <HorizontalProductList
            products={cards}
            onPress={handlePress}
            onEndReached={onEndReached}
            loadingMore={similar.status === 'loadingMore'}
            loadingLabel={t('common.loading')}
            loadMoreError={similar.status === 'pageError' ? t('pdp.similarPageError') : undefined}
            retryLabel={t('common.retry')}
            onRetry={onRetryPage}
          />
        </View>
      )}
    </View>
  );
}

export const SimilarSection = memo(SimilarSectionComponent);
