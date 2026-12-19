import { memo } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Icon, Image, Pressable, makeStyles } from '@ds';

import type { ProductImage } from '../../domain/models';

export type GallerySectionProps = {
  image: ProductImage;
  onZoomPress: () => void;
};

const useStyles = makeStyles((theme) => ({
  wrap: {
    backgroundColor: theme.colors.surface,
  },
  image: {
    width: '100%',
  },
  zoom: {
    position: 'absolute',
    right: theme.spacing.md,
    bottom: theme.spacing.md,
    width: theme.sizes.hitTarget,
    height: theme.sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: theme.radii.sm,
  },
}));

function GallerySectionComponent({ image, onZoomPress }: GallerySectionProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const aspectRatio = image.width / image.height;

  return (
    <View style={styles.wrap}>
      <Image image={image} width={width} alt={image.alt} style={[styles.image, { aspectRatio }]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('a11y.openImage')}
        onPress={onZoomPress}
        style={styles.zoom}
      >
        <Icon name="expand-outline" color="icon" accessibilityLabel={t('a11y.openImage')} />
      </Pressable>
    </View>
  );
}

export const GallerySection = memo(GallerySectionComponent);
