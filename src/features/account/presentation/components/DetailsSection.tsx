import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Divider, SectionTitle, Text, makeStyles } from '@ds';

import type { UserProfile } from '../../domain/models';

export type DetailsSectionProps = {
  profile: UserProfile;
};

const useStyles = makeStyles((theme) => ({
  wrap: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  row: {
    gap: theme.spacing.xxs,
  },
}));

function displayValue(value: string, unknownLabel: string): string {
  return value === 'unknown' ? unknownLabel : value;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const { t } = useTranslation();
  const styles = useStyles();

  return (
    <View accessible accessibilityLabel={t('a11y.detailPair', { label, value })} style={styles.row}>
      <Text variant="label" color="textSecondary">
        {label}
      </Text>
      <Text variant="body">{value}</Text>
    </View>
  );
}

export function DetailsSection({ profile }: DetailsSectionProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const unknownLabel = t('account.unknownValue');
  const episodes = t('account.episodes', { count: profile.episodeCount });

  return (
    <View style={styles.wrap}>
      <SectionTitle>{t('account.detailsTitle')}</SectionTitle>
      <DetailRow label={t('account.gender')} value={t(`account.genderValue.${profile.gender}`)} />
      <Divider />
      <DetailRow label={t('account.origin')} value={displayValue(profile.origin, unknownLabel)} />
      <Divider />
      <DetailRow
        label={t('account.location')}
        value={displayValue(profile.location, unknownLabel)}
      />
      <Divider />
      <DetailRow label={t('account.episodesLabel')} value={episodes} />
    </View>
  );
}
