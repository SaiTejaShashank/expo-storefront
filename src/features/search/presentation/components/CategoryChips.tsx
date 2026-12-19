import { ScrollView } from 'react-native';

import { Pressable, Text, makeStyles } from '@ds';

export type CategoryChip = {
  id: string;
  label: string;
};

export type CategoryChipsProps = {
  categories: readonly CategoryChip[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

const useStyles = makeStyles((theme) => ({
  row: {
    flexGrow: 0,
  },
  content: {
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    alignItems: 'center',
  },
  chip: {
    minHeight: theme.sizes.hitTarget,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.pill,
    borderWidth: theme.sizes.hairline,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  chipSelected: {
    borderColor: theme.colors.selected,
    backgroundColor: theme.colors.surface,
  },
}));

export function CategoryChips({ categories, selectedId, onSelect }: CategoryChipsProps) {
  const styles = useStyles();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.row}
      contentContainerStyle={styles.content}
    >
      {categories.map((category) => {
        const selected = category.id === selectedId;

        return (
          <Pressable
            key={category.id}
            accessibilityRole="tab"
            accessibilityLabel={category.label}
            accessibilityState={{ selected }}
            onPress={() => onSelect(category.id)}
            style={[styles.chip, selected ? styles.chipSelected : null]}
          >
            <Text variant="tab" color={selected ? 'tabActive' : 'tabInactive'}>
              {category.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
