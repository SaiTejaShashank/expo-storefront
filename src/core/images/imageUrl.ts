import { PixelRatio } from 'react-native';

export const IMAGE_WIDTHS = [160, 320, 480, 720, 1080] as const;

const LARGEST_WIDTH = 1080;

export type ImageSource = {
  base: string;
  width: number;
  height: number;
};

const COMPLETE_IMAGE_URL = /\.(jpeg|jpg|png|webp|gif)(\?.*)?$/i;

export function imageUrl(
  image: ImageSource,
  layoutWidth: number,
  pixelRatio: number = PixelRatio.get(),
): string {
  if (COMPLETE_IMAGE_URL.test(image.base)) {
    return image.base;
  }

  const required = layoutWidth * pixelRatio;
  const chosen =
    Number.isFinite(required) && required > 0
      ? (IMAGE_WIDTHS.find((width) => width >= required) ?? LARGEST_WIDTH)
      : LARGEST_WIDTH;

  return `${image.base}_w${chosen}.webp`;
}
