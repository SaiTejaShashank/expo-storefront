import { memo } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { SizeOption, Text, makeStyles } from '@ds';

import type { Size } from '../../domain/models';

export type SizesSectionProps = {
  sizes: readonly Size[];
  selectedSize: string | null;
  onSelect: (code: string) => void;
};

const useStyles = makeStyles((theme) => ({
  wrap: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
}));

function SizesSectionComponent({ sizes, selectedSize, onSelect }: SizesSectionProps) {
  const { t } = useTranslation();
  const styles = useStyles();

  if (sizes.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      <Text variant="caption" color="textSecondary">
        {t('pdp.availableSizes')}
      </Text>
      <View
        style={styles.row}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('pdp.availableSizes')}
      >
        {sizes.map((size) => (
          <SizeOption
            key={size.code}
            label={size.label}
            accessibilityLabel={
              size.inStock
                ? t('a11y.size', { size: size.label })
                : t('a11y.sizeOutOfStock', { size: size.label })
            }
            selected={selectedSize === size.code}
            disabled={!size.inStock}
            onPress={() => onSelect(size.code)}
          />
        ))}
      </View>
    </View>
  );
}

export const SizesSection = memo(SizesSectionComponent);
