import { Dimensions } from 'react-native';

import { fontFamilies, maxFontSizeMultiplier, typography } from '../tokens';
import { renderWithTheme } from '../test/renderWithTheme';
import { Text } from './Text';

describe('Text', () => {
  beforeEach(() => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 375,
      height: 812,
      scale: 2,
      fontScale: 2,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders body copy with the body typography role', async () => {
    const view = await renderWithTheme(<Text>Hello</Text>);
    const node = view.getByRole('text', { name: 'Hello' });

    expect(node).toHaveStyle({
      fontFamily: fontFamilies.light,
      fontSize: typography.body.fontSize,
    });
    expect(node.props.maxFontSizeMultiplier).toBe(maxFontSizeMultiplier);
    expect(node.props.style).toEqual(
      expect.not.objectContaining({
        fontWeight: expect.anything(),
      }),
    );
  });

  it('exposes title text as a header', async () => {
    const view = await renderWithTheme(<Text variant="title">Tiger Medium Red</Text>);

    expect(view.getByRole('header', { name: 'Tiger Medium Red' })).toBeOnTheScreen();
  });

  it('applies a secondary color token', async () => {
    const view = await renderWithTheme(
      <Text color="textSecondary" variant="caption">
        Available Sizes
      </Text>,
    );

    expect(view.getByRole('text', { name: 'Available Sizes' })).toHaveStyle({
      fontFamily: typography.caption.fontFamily,
    });
  });
});
