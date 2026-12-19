import { render, waitFor } from '@testing-library/react-native';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { createContainer } from './container';
import { ContainerProvider, useContainer } from './ContainerProvider';

function Probe() {
  const container = useContainer();
  const [count, setCount] = useState(0);

  useEffect(() => {
    void container.getCategories().then((categories) => {
      setCount(categories.length);
    });
  }, [container]);

  return <Text>{count}</Text>;
}

describe('ContainerProvider', () => {
  it('exposes the immutable container to children', async () => {
    const view = await render(
      <ContainerProvider container={createContainer()}>
        <Probe />
      </ContainerProvider>,
    );

    await waitFor(() => {
      expect(view.getByText('5')).toBeTruthy();
    });
  });
});
