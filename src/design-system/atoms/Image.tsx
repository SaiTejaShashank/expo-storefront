import { Image as ExpoImage, type ImageProps as ExpoImageProps } from 'expo-image';

import { imageUrl, type ImageSource } from '@/core/images/imageUrl';

import { makeStyles, useTheme } from '../theme';

type ImageBaseProps = {
  image: ImageSource;
  width: number;
  alt: string;
  recyclingKey?: string;
  style?: ExpoImageProps['style'];
  contentFit?: ExpoImageProps['contentFit'];
};

type ListImageProps = ImageBaseProps & {
  inList: true;
  recyclingKey: string;
};

type SingleImageProps = ImageBaseProps & {
  inList?: false;
};

export type ImageProps = ListImageProps | SingleImageProps;

const useStyles = makeStyles((theme) => ({
  image: {
    backgroundColor: theme.colors.placeholder,
  },
}));

export function Image({
  image,
  width,
  alt,
  recyclingKey,
  inList = false,
  style,
  contentFit = 'cover',
}: ImageProps) {
  const theme = useTheme();
  const styles = useStyles();

  if (!Number.isFinite(width) || width <= 0) {
    throw new Error('Image requires a positive layout width.');
  }

  if (inList && !recyclingKey) {
    throw new Error('Image requires a recyclingKey when rendered in a list.');
  }

  return (
    <ExpoImage
      accessible
      accessibilityLabel={alt}
      accessibilityRole="image"
      cachePolicy="memory-disk"
      contentFit={contentFit}
      recyclingKey={recyclingKey}
      source={{ uri: imageUrl(image, width) }}
      style={[styles.image, style]}
      transition={theme.motion.imageTransitionMs}
    />
  );
}
