import { View } from 'react-native';

import { Icon } from '../atoms/Icon';
import { Pressable } from '../atoms/Pressable';
import { Text } from '../atoms/Text';
import { useTheme } from '../theme';

import { useSearchFieldStyles } from './searchFieldStyles';

export type SearchBarButtonProps = {
  placeholder: string;
  accessibilityLabel: string;
  onPress: () => void;
};

export function SearchBarButton({
  placeholder,
  accessibilityLabel,
  onPress,
}: SearchBarButtonProps) {
  const theme = useTheme();
  const styles = useSearchFieldStyles();

  return (
    <Pressable
      accessibilityRole="search"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      visualSize={theme.sizes.searchBar}
      style={styles.field}
    >
      <Text variant="body" color="textSecondary">
        {placeholder}
      </Text>
      <View>
        <Icon name="search" color="iconMuted" />
      </View>
    </Pressable>
  );
}
