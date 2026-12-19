import { render } from '@testing-library/react-native';

import Index from '../app/index';

describe('Index', () => {
  it('renders the blank foundation screen', async () => {
    const view = await render(<Index />);

    expect(view.toJSON()).toBeTruthy();
  });
});
