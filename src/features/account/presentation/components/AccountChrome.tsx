import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text, makeStyles } from '@ds';

const useStyles = makeStyles((theme) => ({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  title: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
  },
  body: {
    flex: 1,
  },
}));

export function AccountChrome({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const styles = useStyles();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.title}>
        <Text variant="title" accessibilityRole="header">
          {t('account.title')}
        </Text>
      </View>
      <View style={styles.body}>{children}</View>
    </SafeAreaView>
  );
}
