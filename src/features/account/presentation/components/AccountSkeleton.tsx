import { useEffect } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Skeleton, makeStyles, useTheme } from '@ds';

const useStyles = makeStyles((theme) => ({
  wrap: {
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
  block: {
    alignSelf: 'stretch',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.md,
  },
  avatar: {
    borderRadius: theme.radii.pill,
  },
}));

export function AccountSkeleton() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useStyles();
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
      <Skeleton
        width={theme.sizes.avatar}
        height={theme.sizes.avatar}
        accessibilityLabel={label}
        accessible={false}
        style={styles.avatar}
      />
      <Skeleton
        width="50%"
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
      <View style={styles.block}>
        <Skeleton
          width="40%"
          height={theme.spacing.md}
          accessibilityLabel={label}
          accessible={false}
        />
        <Skeleton
          width="80%"
          height={theme.spacing.md}
          accessibilityLabel={label}
          accessible={false}
        />
        <Skeleton
          width="70%"
          height={theme.spacing.md}
          accessibilityLabel={label}
          accessible={false}
        />
      </View>
    </View>
  );
}
