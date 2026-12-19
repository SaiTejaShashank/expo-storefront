import { renderWithTheme } from '../test/renderWithTheme';
import { SectionTitle } from './SectionTitle';

describe('SectionTitle', () => {
  it('exposes the section name as a header', async () => {
    const view = await renderWithTheme(<SectionTitle>DESCRIPTION</SectionTitle>);

    expect(view.getByRole('header', { name: 'DESCRIPTION' })).toBeOnTheScreen();
  });
});
