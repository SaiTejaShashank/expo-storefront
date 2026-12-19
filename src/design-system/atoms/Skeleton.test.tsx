import { AccessibilityInfo } from 'react-native';

import { renderWithTheme } from '../test/renderWithTheme';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders a busy placeholder with a fixed size', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);

    const view = await renderWithTheme(
      <Skeleton width={120} height={16} accessibilityLabel="Loading product" />,
    );
    const node = view.getByLabelText('Loading product');

    expect(node).toHaveStyle({ width: 120, height: 16 });
    expect(node).toHaveProp('accessibilityState', { busy: true });
  });

  it('keeps a static placeholder when Reduce Motion is enabled', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);

    const view = await renderWithTheme(
      <Skeleton width={120} height={16} accessibilityLabel="Loading product" />,
    );

    expect(view.getByLabelText('Loading product')).toHaveProp('accessibilityState', { busy: true });
  });
});
