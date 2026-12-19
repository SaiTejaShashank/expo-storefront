import { imageUrl } from '@/core/images/imageUrl';

import { motion } from '../tokens';
import { renderWithTheme } from '../test/renderWithTheme';
import { Image } from './Image';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

const image = {
  base: 'https://cdn.example/images/tiger-tee-red',
  width: 1080,
  height: 1350,
};

describe('Image', () => {
  it('requests the width-bucket URL and exposes the alt text', async () => {
    const view = await renderWithTheme(
      <Image image={image} width={180} alt="Red graphic T-shirt, front view" />,
    );
    const node = view.getByLabelText('Red graphic T-shirt, front view');

    expect(node).toHaveProp('source', { uri: imageUrl(image, 180) });
    expect(node).toHaveProp('cachePolicy', 'memory-disk');
    expect(node).toHaveProp('transition', motion.imageTransitionMs);
  });

  it('passes recyclingKey for list cells', async () => {
    const view = await renderWithTheme(
      <Image
        image={image}
        width={160}
        alt="Red graphic T-shirt, front view"
        inList
        recyclingKey="tiger-tee-red"
      />,
    );

    expect(view.getByLabelText('Red graphic T-shirt, front view')).toHaveProp(
      'recyclingKey',
      'tiger-tee-red',
    );
  });

  it('rejects a missing layout width', async () => {
    await expect(
      renderWithTheme(<Image image={image} width={0} alt="Red graphic T-shirt, front view" />),
    ).rejects.toThrow('Image requires a positive layout width.');
  });
});
