import { View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Skeleton, makeStyles, useTheme } from '@ds';

const useStyles = makeStyles((theme) => ({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.xs,
  },
  cell: {
    width: '50%',
    padding: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
}));

export function SearchGridSkeleton() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const cardWidth = width / theme.sizes.gridColumns - theme.spacing.xs * 2;
  const imageHeight = cardWidth / theme.aspectRatios.product;
  const label = t('common.loading');

  return (
    <View style={styles.grid}>
      {['a', 'b', 'c', 'd'].map((key) => (
        <View key={key} style={styles.cell}>
          <Skeleton width={cardWidth} height={imageHeight} accessibilityLabel={label} />
          <Skeleton width="70%" height={theme.spacing.md} accessibilityLabel={label} />
        </View>
      ))}
    </View>
  );
}
