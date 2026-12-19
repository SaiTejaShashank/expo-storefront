import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Text, makeStyles } from '@ds';

const useStyles = makeStyles((theme) => ({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.lg,
  },
}));

export default function SearchRoute() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { category } = useLocalSearchParams<{ category?: string }>();

  return (
    <View style={styles.screen}>
      <Text variant="title">{t('search.placeholder')}</Text>
      {category ? <Text variant="caption">{category}</Text> : null}
    </View>
  );
}
