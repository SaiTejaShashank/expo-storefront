import { Link, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { EmptyState, makeStyles } from '@ds';
import { View } from 'react-native';

const useStyles = makeStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
  },
}));

export default function NotFoundRoute() {
  const { t } = useTranslation();
  const styles = useStyles();

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: t('nav.notFoundTitle') }} />
      <EmptyState title={t('nav.notFoundTitle')} message={t('nav.notFoundMessage')} />
      <Link href="/">{t('a11y.home')}</Link>
    </View>
  );
}
