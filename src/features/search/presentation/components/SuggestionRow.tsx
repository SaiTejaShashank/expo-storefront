import { memo } from 'react';
import { View } from 'react-native';

import { Divider, Icon, Pressable, Text, makeStyles } from '@ds';

export type SuggestionRowProps = {
  id: string;
  title: string;
  accessibilityLabel: string;
  onPress: (id: string) => void;
};

const useStyles = makeStyles((theme) => ({
  row: {
    minHeight: theme.sizes.hitTarget,
    paddingHorizontal: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  title: {
    flex: 1,
  },
}));

function SuggestionRowComponent({ id, title, accessibilityLabel, onPress }: SuggestionRowProps) {
  const styles = useStyles();

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={() => onPress(id)}
        style={styles.row}
      >
        <Icon name="search" color="iconMuted" />
        <View style={styles.title}>
          <Text variant="price">{title}</Text>
        </View>
      </Pressable>
      <Divider />
    </View>
  );
}

export const SuggestionRow = memo(SuggestionRowComponent);
