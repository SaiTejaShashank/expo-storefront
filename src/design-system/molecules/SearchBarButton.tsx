import { View } from 'react-native';

import { Icon } from '../atoms/Icon';
import { Pressable } from '../atoms/Pressable';
import { Text } from '../atoms/Text';
import { makeStyles, useTheme } from '../theme';

export type SearchBarButtonProps = {
  placeholder: string;
  accessibilityLabel: string;
  onPress: () => void;
};

const useStyles = makeStyles((theme) => ({
  bar: {
    minHeight: theme.sizes.searchBar,
    borderWidth: theme.sizes.hairline,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.sm,
    paddingHorizontal: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background,
  },
}));

export function SearchBarButton({
  placeholder,
  accessibilityLabel,
  onPress,
}: SearchBarButtonProps) {
  const theme = useTheme();
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="search"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      visualSize={theme.sizes.searchBar}
      style={styles.bar}
    >
      <Text variant="caption" color="textSecondary">
        {placeholder}
      </Text>
      <View>
        <Icon name="search" color="iconMuted" />
      </View>
    </Pressable>
  );
}
