import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Divider, SectionTitle, Text, makeStyles } from '@ds';

import { readAppInfo } from '../appInfo';

export type AppInfoSectionProps = {
  configVersion: number;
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

function InfoRow({ label, value }: { label: string; value: string }) {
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

export function AppInfoSection({ configVersion }: AppInfoSectionProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const info = readAppInfo(configVersion);
  const embedded = t('account.embedded');
  const updateId = info.embedded || !info.updateId ? embedded : info.updateId;
  const channel = info.embedded || !info.channel ? embedded : info.channel;

  return (
    <View style={styles.wrap}>
      <SectionTitle>{t('account.appInfoTitle')}</SectionTitle>
      <InfoRow label={t('account.appVersion')} value={info.appVersion} />
      <Divider />
      <InfoRow label={t('account.buildVariant')} value={info.buildVariant} />
      <Divider />
      <InfoRow label={t('account.configVersion')} value={info.configVersion} />
      <Divider />
      <InfoRow label={t('account.updateId')} value={updateId} />
      <Divider />
      <InfoRow label={t('account.channel')} value={channel} />
    </View>
  );
}
