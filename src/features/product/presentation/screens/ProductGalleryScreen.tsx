import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';

import { useContainer } from '@/app-di/ContainerProvider';
import { isAppError } from '@/core/errors/appError';
import { Image, Pressable, Text, makeStyles, useTheme } from '@ds';

import type { ProductImage } from '../../domain/models';

export type ProductGalleryScreenProps = {
  productId: string;
};

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DISMISS_DISTANCE = 120;

const useStyles = makeStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
  },
  close: {
    position: 'absolute',
    top: theme.spacing.xl,
    right: theme.spacing.md,
    minHeight: theme.sizes.hitTarget,
    minWidth: theme.sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: theme.zIndex.modal,
  },
  image: {
    width: '100%',
  },
}));

export function ProductGalleryScreen({ productId }: ProductGalleryScreenProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const theme = useTheme();
  const router = useRouter();
  const container = useContainer();
  const { width, height } = useWindowDimensions();
  const [image, setImage] = useState<ProductImage | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  useEffect(() => {
    const controller = new AbortController();

    void container
      .getProductDetail(productId, { signal: controller.signal })
      .then((product) => {
        setImage(product.image);
      })
      .catch((error: unknown) => {
        if (isAppError(error) && error.code === 'cancelled') {
          return;
        }
      });

    return () => {
      controller.abort();
    };
  }, [container, productId]);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => subscription.remove();
  }, []);

  const close = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/');
  }, [router]);

  const settle = useCallback(
    (nextScale: number) => {
      'worklet';
      if (reduceMotion) {
        scale.value = nextScale;
        return;
      }

      scale.value = withSpring(nextScale, { reduceMotion: ReduceMotion.System });
    },
    [reduceMotion, scale],
  );

  const pinch = Gesture.Pinch()
    .onUpdate((event) => {
      const next = savedScale.value * event.scale;
      scale.value = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next));
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const pan = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = savedX.value + event.translationX;
      translateY.value = savedY.value + event.translationY;
    })
    .onEnd((event) => {
      if (scale.value <= MIN_SCALE && event.translationY > DISMISS_DISTANCE) {
        runOnJS(close)();
        return;
      }

      savedX.value = translateX.value;
      savedY.value = translateY.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      const next = scale.value > MIN_SCALE ? MIN_SCALE : 2;
      savedScale.value = next;
      settle(next);
      if (next === MIN_SCALE) {
        translateX.value = reduceMotion ? 0 : withTiming(0);
        translateY.value = reduceMotion ? 0 : withTiming(0);
        savedX.value = 0;
        savedY.value = 0;
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <View style={styles.screen} accessibilityViewIsModal>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('a11y.close')}
        onPress={close}
        style={styles.close}
      >
        <Text variant="label" color="onOverlay">
          {t('a11y.close')}
        </Text>
      </Pressable>
      {image ? (
        <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, doubleTap)}>
          <Animated.View style={animatedStyle}>
            <Image
              image={image}
              width={width}
              alt={image.alt}
              contentFit="contain"
              style={[styles.image, { height: height * theme.aspectRatios.product }]}
            />
          </Animated.View>
        </GestureDetector>
      ) : null}
    </View>
  );
}
