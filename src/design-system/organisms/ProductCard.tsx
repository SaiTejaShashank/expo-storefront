import { memo } from 'react';
import { View } from 'react-native';

import type { ImageSource } from '@/core/images/imageUrl';

import { Image } from '../atoms/Image';
import { Pressable } from '../atoms/Pressable';
import { Text } from '../atoms/Text';
import { Price } from '../molecules/Price';
import { makeStyles } from '../theme';

export type ProductCardModel = {
  id: string;
  title: string;
  price: string;
  image: ImageSource;
  alt: string;
};

export type ProductCardProps = {
  product: ProductCardModel;
  width: number;
  variant?: 'rail' | 'grid';
  onPress: (id: string) => void;
};

const useStyles = makeStyles((theme) => ({
  card: {
    gap: theme.spacing.xs,
  },
  image: {
    width: '100%',
    aspectRatio: theme.aspectRatios.product,
    backgroundColor: theme.colors.surface,
  },
}));

function ProductCardComponent({ product, width, variant = 'grid', onPress }: ProductCardProps) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.title}, ${product.price}`}
      onPress={() => onPress(product.id)}
      style={styles.card}
    >
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Image
          image={product.image}
          width={width}
          alt={product.alt}
          accessible={false}
          inList
          recyclingKey={product.id}
          style={styles.image}
        />
      </View>
      <Text variant={variant === 'rail' ? 'caption' : 'body'} numberOfLines={2}>
        {product.title}
      </Text>
      <Price value={product.price} accessibilityLabel={product.price} />
    </Pressable>
  );
}

export const ProductCard = memo(ProductCardComponent);
