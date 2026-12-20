import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { setAppLanguage, SUPPORTED_LANGUAGES } from '@/core/i18n';
import type { AppLanguage, ThemePreference } from '@/core/preferences/appearance';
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

function PreferenceRadios<T extends string>({
  options,
  selected,
  labelFor,
  onSelect,
}: {
  options: readonly T[];
  selected: T;
  labelFor: (option: T) => string;
  onSelect: (option: T) => void;
}) {
  const styles = useStyles();

  return (
    <>
      {options.map((option) => {
        const isSelected = selected === option;
        const label = labelFor(option);

        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ selected: isSelected, checked: isSelected }}
            onPress={() => onSelect(option)}
            style={styles.option}
          >
            <View style={[styles.radio, isSelected ? styles.radioSelected : null]}>
              {isSelected ? <View style={styles.radioDot} /> : null}
            </View>
            <Text variant="body">{label}</Text>
          </Pressable>
        );
      })}
    </>
  );
}

export function PreferencesSection() {
  const { t, i18n } = useTranslation();
  const styles = useStyles();
  const { preference, setPreference } = useThemePreference();
  const language: AppLanguage = i18n.language === 'hi' ? 'hi' : 'en';

  return (
    <View style={styles.wrap}>
      <SectionTitle>{t('account.preferencesTitle')}</SectionTitle>
      <Text variant="label" color="textSecondary">
        {t('account.themeLabel')}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('account.themeLabel')}>
        <PreferenceRadios
          options={THEME_OPTIONS}
          selected={preference}
          labelFor={(option) => t(`account.theme.${option}`)}
          onSelect={setPreference}
        />
      </View>
      <Text variant="label" color="textSecondary">
        {t('account.languageLabel')}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('account.languageLabel')}>
        <PreferenceRadios
          options={SUPPORTED_LANGUAGES}
          selected={language}
          labelFor={(option) => t(`account.language.${option}`)}
          onSelect={(option) => {
            void setAppLanguage(option);
          }}
        />
      </View>
    </View>
  );
}
