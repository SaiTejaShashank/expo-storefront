import type { SectionConfig } from '@/core/remote-config/schema';
import {
  isAccountSectionType,
  type AccountSectionType,
} from '@/core/remote-config/sectionRegistry';

import type { UserProfile } from '../../domain/models';
import { AppInfoSection } from './AppInfoSection';
import { DetailsSection } from './DetailsSection';
import { PreferencesSection } from './PreferencesSection';
import { ProfileHeaderSection } from './ProfileHeaderSection';

export type AccountSectionsProps = {
  profile: UserProfile;
  sections: readonly SectionConfig[];
  configVersion: number;
};

export function AccountSections({ profile, sections, configVersion }: AccountSectionsProps) {
  return (
    <>
      {sections.map((section) => {
        if (!isAccountSectionType(section.type)) {
          return null;
        }

        const type: AccountSectionType = section.type;

        switch (type) {
          case 'account.profile':
            return <ProfileHeaderSection key={section.id} profile={profile} />;
          case 'account.details':
            return <DetailsSection key={section.id} profile={profile} />;
          case 'account.preferences':
            return <PreferencesSection key={section.id} />;
          case 'account.appInfo':
            return <AppInfoSection key={section.id} configVersion={configVersion} />;
        }
      })}
    </>
  );
}
