import { memo } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ColorSwatch, Text, makeStyles } from '@ds';

import type { ColorVariant } from '../../domain/models';

export type ColorsSectionProps = {
  colors: readonly ColorVariant[];
  selectedProductId: string;
  onSelect: (productId: string) => void;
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
  },
}));

function ColorsSectionComponent({ colors, selectedProductId, onSelect }: ColorsSectionProps) {
  const { t } = useTranslation();
  const styles = useStyles();

  if (colors.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      <Text variant="caption" color="textSecondary">
        {t('pdp.colors')}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={t('pdp.colors')}>
        {colors.map((color) => (
          <ColorSwatch
            key={color.productId}
            color={color.hex}
            accessibilityLabel={t('a11y.colour', { name: color.name })}
            selected={color.productId === selectedProductId}
            onPress={() => onSelect(color.productId)}
          />
        ))}
      </View>
    </View>
  );
}

export const ColorsSection = memo(ColorsSectionComponent);
