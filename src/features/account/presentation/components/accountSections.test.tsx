import { renderWithProviders } from '@/features/product/presentation/test/renderWithProviders';

import type { UserProfile } from '../../domain/models';
import { AccountSections } from './AccountSections';
import { DetailsSection } from './DetailsSection';
import { ProfileHeaderSection } from './ProfileHeaderSection';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

jest.mock('expo-updates', () => ({
  isEnabled: false,
  isEmbeddedLaunch: true,
  updateId: null,
  channel: null,
}));

const profile: UserProfile = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'alive',
  species: 'Human',
  gender: 'male',
  origin: 'Earth (C-137)',
  location: 'Citadel of Ricks',
  episodeCount: 51,
  avatar: {
    base: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    width: 300,
    height: 300,
  },
};

describe('account sections', () => {
  it('shows the avatar label, name, status text and species', async () => {
    const view = await renderWithProviders(<ProfileHeaderSection profile={profile} />);

    expect(view.getByLabelText('Profile photo of Rick Sanchez')).toBeTruthy();
    expect(view.getByRole('header', { name: 'Rick Sanchez' })).toBeTruthy();
    expect(view.getByLabelText('Status Alive')).toBeTruthy();
    expect(view.getByText('Human')).toBeTruthy();
  });

  it('reads details as label and value pairs', async () => {
    const view = await renderWithProviders(<DetailsSection profile={profile} />);

    expect(view.getByLabelText('Gender, Male')).toBeTruthy();
    expect(view.getByLabelText('Origin, Earth (C-137)')).toBeTruthy();
    expect(view.getByLabelText('Current location, Citadel of Ricks')).toBeTruthy();
    expect(view.getByLabelText('Episodes, 51 episodes')).toBeTruthy();
  });

  it('renders only the sections listed in config', async () => {
    const view = await renderWithProviders(
      <AccountSections
        profile={profile}
        configVersion={1}
        sections={[
          { id: 'profile', type: 'account.profile' },
          { id: 'appInfo', type: 'account.appInfo' },
        ]}
      />,
    );

    expect(view.getByText('Rick Sanchez')).toBeTruthy();
    expect(view.getByText('App info')).toBeTruthy();
    expect(view.queryByText('Details')).toBeNull();
    expect(view.getByLabelText('EAS update id, Embedded')).toBeTruthy();
  });
});
