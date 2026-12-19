import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { CategoryTabs, Pressable, SearchBarButton, Text, makeStyles } from '@ds';

export type PdpHeaderCategory = {
  id: string;
  label: string;
};

export type PdpHeaderProps = {
  categories: readonly PdpHeaderCategory[];
  selectedCategoryId: string;
  onLogoPress: () => void;
  onCategoryPress: (id: string) => void;
  onSearchPress: () => void;
};

const useStyles = makeStyles((theme) => ({
  header: {
    backgroundColor: theme.colors.background,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  logoRow: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: theme.sizes.hitTarget,
    paddingTop: theme.spacing.sm,
  },
  search: {
    paddingHorizontal: theme.spacing.md,
  },
}));

export function PdpHeader({
  categories,
  selectedCategoryId,
  onLogoPress,
  onCategoryPress,
  onSearchPress,
}: PdpHeaderProps) {
  const { t } = useTranslation();
  const styles = useStyles();

  return (
    <View style={styles.header}>
      <View style={styles.logoRow}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={t('a11y.home')}
          onPress={onLogoPress}
        >
          <Text variant="title">{t('pdp.logo')}</Text>
        </Pressable>
      </View>
      <CategoryTabs tabs={categories} selectedId={selectedCategoryId} onSelect={onCategoryPress} />
      <View style={styles.search}>
        <SearchBarButton
          placeholder={t('search.placeholder')}
          accessibilityLabel={t('a11y.search')}
          onPress={onSearchPress}
        />
      </View>
    </View>
  );
}
