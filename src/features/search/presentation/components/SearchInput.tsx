import { TextInput, View } from 'react-native';

import { Icon, Pressable, makeStyles, useTheme } from '@ds';

export type SearchInputProps = {
  value: string;
  placeholder: string;
  accessibilityLabel: string;
  backLabel: string;
  submitLabel: string;
  autoFocus?: boolean;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
};

const useStyles = makeStyles((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  field: {
    flex: 1,
    minHeight: theme.sizes.hitTarget,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  input: {
    flex: 1,
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.body.fontFamily,
    fontSize: theme.typography.body.fontSize,
    lineHeight: theme.typography.body.lineHeight,
    paddingVertical: theme.spacing.xs,
  },
}));

export function SearchInput({
  value,
  placeholder,
  accessibilityLabel,
  backLabel,
  submitLabel,
  autoFocus = false,
  onChangeText,
  onSubmit,
  onBack,
}: SearchInputProps) {
  const theme = useTheme();
  const styles = useStyles();

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        onPress={onBack}
        visualSize={theme.sizes.iconLg}
      >
        <Icon name="arrow-back" />
      </Pressable>
      <View style={styles.field}>
        <TextInput
          value={value}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textSecondary}
          accessibilityRole="search"
          accessibilityLabel={accessibilityLabel}
          autoFocus={autoFocus}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={submitLabel}
          onPress={onSubmit}
          visualSize={theme.sizes.iconMd}
        >
          <Icon name="search" color="iconMuted" />
        </Pressable>
      </View>
    </View>
  );
}
