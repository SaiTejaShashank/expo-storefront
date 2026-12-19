import { Dimensions } from 'react-native';

const GUIDELINE_BASE_WIDTH = 375;

export function moderateScale(size: number, factor = 0.5): number {
  const { width } = Dimensions.get('window');
  const scale = width / GUIDELINE_BASE_WIDTH;

  return size + (scale * size - size) * factor;
}
