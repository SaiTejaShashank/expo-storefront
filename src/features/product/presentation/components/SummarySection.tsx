import { memo } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { formatPrice } from '@/core/utils/formatPrice';
import { Price, Text, makeStyles } from '@ds';

import type { Money } from '../../domain/models';

export type SummarySectionProps = {
  title: string;
  price: Money;
  priceRefreshing?: boolean;
};

const useStyles = makeStyles((theme) => ({
  wrap: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
}));

function SummarySectionComponent({ title, price, priceRefreshing = false }: SummarySectionProps) {
  const styles = useStyles();
  const { t } = useTranslation();
  const value = formatPrice(price.amount, price.currency);
  const compareAt =
    price.compareAt === null ? undefined : formatPrice(price.compareAt, price.currency);
  const accessibilityLabel = priceRefreshing ? `${value}. ${t('pdp.priceRefreshing')}` : value;

  return (
    <View style={styles.wrap}>
      <Text variant="title">{title}</Text>
      <Price
        value={value}
        compareAt={compareAt}
        accessibilityLabel={accessibilityLabel}
        refreshing={priceRefreshing}
      />
    </View>
  );
}

export const SummarySection = memo(SummarySectionComponent);
