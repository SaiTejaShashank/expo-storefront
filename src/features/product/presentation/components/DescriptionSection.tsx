import { memo, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Pressable, SectionTitle, Text, makeStyles } from '@ds';

import type { ProductDescription } from '../../domain/models';

export type DescriptionSectionProps = {
  description: ProductDescription;
  collapsedLines: number;
};

const useStyles = makeStyles((theme) => ({
  wrap: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  toggle: {
    minHeight: theme.sizes.hitTarget,
    justifyContent: 'center',
  },
}));

function DescriptionSectionComponent({ description, collapsedLines }: DescriptionSectionProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const [expanded, setExpanded] = useState(false);
  const needsToggle = description.summary.length > 0 || description.highlights.length > 0;

  return (
    <View style={styles.wrap}>
      <SectionTitle>{t('pdp.description')}</SectionTitle>
      <Text variant="body" numberOfLines={expanded ? undefined : collapsedLines}>
        {description.summary}
      </Text>
      {expanded
        ? description.highlights.map((highlight) => (
            <Text key={highlight} variant="body" color="textSecondary">
              {highlight}
            </Text>
          ))
        : null}
      {needsToggle ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? t('pdp.showLess') : t('pdp.showMore')}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((value) => !value)}
          style={styles.toggle}
        >
          <Text variant="label">{expanded ? t('pdp.showLess') : t('pdp.showMore')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export const DescriptionSection = memo(DescriptionSectionComponent);
