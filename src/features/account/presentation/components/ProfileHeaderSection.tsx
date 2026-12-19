import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Image, Text, makeStyles, useTheme } from '@ds';

import type { CharacterStatus, UserProfile } from '../../domain/models';

export type ProfileHeaderSectionProps = {
  profile: UserProfile;
};

const useStyles = makeStyles((theme) => ({
  wrap: {
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  avatar: {
    width: theme.sizes.avatar,
    height: theme.sizes.avatar,
    borderRadius: theme.radii.pill,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  dot: {
    width: theme.spacing.xs,
    height: theme.spacing.xs,
    borderRadius: theme.radii.pill,
  },
  alive: {
    backgroundColor: theme.colors.textPrimary,
  },
  dead: {
    backgroundColor: theme.colors.danger,
  },
  unknown: {
    backgroundColor: theme.colors.textSecondary,
  },
}));

function statusStyle(status: CharacterStatus): 'alive' | 'dead' | 'unknown' {
  return status;
}

export function ProfileHeaderSection({ profile }: ProfileHeaderSectionProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useStyles();
  const statusText = t(`account.status.${profile.status}`);
  const species = profile.species === 'unknown' ? t('account.unknownValue') : profile.species;
  const name = profile.name === 'unknown' ? t('account.unknownValue') : profile.name;

  return (
    <View style={styles.wrap}>
      <Image
        image={profile.avatar}
        width={theme.sizes.avatar}
        alt={t('account.profilePhoto', { name })}
        style={styles.avatar}
      />
      <Text variant="title" accessibilityRole="header">
        {name}
      </Text>
      <View
        accessible
        accessibilityLabel={t('account.statusLabel', { status: statusText })}
        style={styles.statusRow}
      >
        <View style={[styles.dot, styles[statusStyle(profile.status)]]} />
        <Text variant="body">{statusText}</Text>
      </View>
      <Text variant="body" color="textSecondary">
        {species}
      </Text>
    </View>
  );
}
