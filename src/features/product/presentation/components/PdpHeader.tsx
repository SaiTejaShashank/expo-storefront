import { View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useTranslation } from 'react-i18next';

import { CategoryTabs, Icon, Pressable, SearchBarButton, Text, makeStyles } from '@ds';

const appIcon = require('../../../../../assets/images/icon.png');

export type PdpHeaderCategory = {
  id: string;
  label: string;
};

export type PdpHeaderProps = {
  categories: readonly PdpHeaderCategory[];
  selectedCategoryId: string;
  bagCount: number;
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: theme.sizes.hitTarget,
    paddingTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  logo: {
    width: theme.sizes.logo,
    height: theme.sizes.logo,
  },
  cart: {
    position: 'absolute',
    right: theme.spacing.md,
    top: theme.spacing.sm,
    minHeight: theme.sizes.hitTarget,
    minWidth: theme.sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 2,
    minWidth: theme.spacing.md,
    height: theme.spacing.md,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.buttonPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xxs,
  },
  search: {
    paddingHorizontal: theme.spacing.md,
  },
}));

export function PdpHeader({
  categories,
  selectedCategoryId,
  bagCount,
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
          accessibilityRole="button"
          accessibilityLabel={t('a11y.home')}
          onPress={onLogoPress}
        >
          <ExpoImage
            testID="pdp-app-icon"
            source={appIcon}
            style={styles.logo}
            contentFit="contain"
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        </Pressable>
        <View
          accessible
          accessibilityLabel={t('a11y.cart', { count: bagCount })}
          style={styles.cart}
        >
          <Icon name="bag-outline" />
          {bagCount > 0 ? (
            <View style={styles.badge}>
              <Text variant="caption" color="buttonPrimaryText">
                {bagCount > 99 ? '99+' : String(bagCount)}
              </Text>
            </View>
          ) : null}
        </View>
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
