import { ScrollView } from 'react-native';

import { Pressable } from '../atoms/Pressable';
import { Text } from '../atoms/Text';
import { makeStyles } from '../theme';

export type CategoryTab = {
  id: string;
  label: string;
};

export type CategoryTabsProps = {
  tabs: readonly CategoryTab[];
  selectedId: string;
  onSelect: (id: string) => void;
};

const useStyles = makeStyles((theme) => ({
  row: {
    flexGrow: 0,
  },
  content: {
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
  },
  tab: {
    minHeight: theme.sizes.hitTarget,
    justifyContent: 'center',
  },
}));

export function CategoryTabs({ tabs, selectedId, onSelect }: CategoryTabsProps) {
  const styles = useStyles();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      style={styles.row}
      contentContainerStyle={styles.content}
    >
      {tabs.map((tab) => {
        const selected = tab.id === selectedId;

        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected }}
            onPress={() => onSelect(tab.id)}
            style={styles.tab}
          >
            <Text variant="tab" color={selected ? 'tabActive' : 'tabInactive'}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
