import { useEffect } from 'react';
import { AccessibilityInfo, View } from 'react-native';

import { Pressable } from '../atoms/Pressable';
import { Text } from '../atoms/Text';
import { makeStyles } from '../theme';

type RetryProps = {
  retryLabel: string;
  onRetry: () => void;
};

export type ErrorStateProps = {
  title: string;
  message: string;
} & RetryProps;

export type EmptyStateProps = {
  title: string;
  message: string;
};

export type InlineErrorProps = {
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
};

const useStyles = makeStyles((theme) => ({
  block: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  retry: {
    minHeight: theme.sizes.hitTarget,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md,
  },
}));

function useAnnounce(message: string) {
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message);
  }, [message]);
}

export function ErrorState({ title, message, retryLabel, onRetry }: ErrorStateProps) {
  const styles = useStyles();
  useAnnounce(`${title}. ${message}`);

  return (
    <View style={styles.block}>
      <Text variant="title">{title}</Text>
      <Text variant="body" color="textSecondary">
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={retryLabel}
        onPress={onRetry}
        style={styles.retry}
      >
        <Text variant="label">{retryLabel}</Text>
      </Pressable>
    </View>
  );
}

export function EmptyState({ title, message }: EmptyStateProps) {
  const styles = useStyles();
  useAnnounce(`${title}. ${message}`);

  return (
    <View style={styles.block}>
      <Text variant="title">{title}</Text>
      <Text variant="body" color="textSecondary">
        {message}
      </Text>
    </View>
  );
}

export function InlineError({ message, retryLabel, onRetry }: InlineErrorProps) {
  const styles = useStyles();
  useAnnounce(message);

  return (
    <View style={styles.inline}>
      <Text variant="caption" color="danger">
        {message}
      </Text>
      {retryLabel && onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
          onPress={onRetry}
          style={styles.retry}
        >
          <Text variant="label">{retryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
