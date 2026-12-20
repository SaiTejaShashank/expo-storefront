import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import type { ThemePreference } from '@/core/preferences/appearance';
import { Pressable, SectionTitle, Text, makeStyles, useThemePreference } from '@ds';

const THEME_OPTIONS: ThemePreference[] = ['system', 'light', 'dark'];

const useStyles = makeStyles((theme) => ({
  wrap: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  option: {
    minHeight: theme.sizes.hitTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  radio: {
    width: theme.spacing.md,
    height: theme.spacing.md,
    borderRadius: theme.radii.pill,
    borderWidth: theme.sizes.hairline,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: theme.colors.selected,
  },
  radioDot: {
    width: theme.spacing.xs,
    height: theme.spacing.xs,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.selected,
  },
}));

export function PreferencesSection() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { preference, setPreference } = useThemePreference();

  return (
    <View style={styles.wrap}>
      <SectionTitle>{t('account.preferencesTitle')}</SectionTitle>
      <Text variant="label" color="textSecondary">
        {t('account.themeLabel')}
      </Text>
      {THEME_OPTIONS.map((option) => {
        const selected = preference === option;
        const label = t(`account.theme.${option}`);

        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => setPreference(option)}
            style={styles.option}
          >
            <View style={[styles.radio, selected ? styles.radioSelected : null]}>
              {selected ? <View style={styles.radioDot} /> : null}
            </View>
            <Text variant="body">{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
