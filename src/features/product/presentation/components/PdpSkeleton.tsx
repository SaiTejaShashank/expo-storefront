import { useEffect } from 'react';
import { AccessibilityInfo, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Skeleton, makeStyles, useTheme } from '@ds';

const useStyles = makeStyles((theme) => ({
  wrap: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  block: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
}));

export function PdpSkeleton() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const imageHeight = width / theme.aspectRatios.product;
  const label = t('common.loading');

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(label);
  }, [label]);

  return (
    <View
      accessible
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      style={styles.wrap}
    >
      <Skeleton width={width} height={imageHeight} accessibilityLabel={label} accessible={false} />
      <View style={styles.block}>
        <Skeleton
          width="70%"
          height={theme.spacing.lg}
          accessibilityLabel={label}
          accessible={false}
        />
        <Skeleton
          width="30%"
          height={theme.spacing.md}
          accessibilityLabel={label}
          accessible={false}
        />
        <Skeleton
          width="50%"
          height={theme.spacing.md}
          accessibilityLabel={label}
          accessible={false}
        />
      </View>
    </View>
  );
}
