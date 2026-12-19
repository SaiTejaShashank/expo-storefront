import { Text } from '../atoms/Text';

export type SectionTitleProps = {
  children: string;
};

export function SectionTitle({ children }: SectionTitleProps) {
  return (
    <Text variant="label" accessibilityRole="header">
      {children}
    </Text>
  );
}
