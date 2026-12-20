import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Icon, useTheme } from '@ds';

export default function TabsLayout() {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.tabActive,
        tabBarInactiveTintColor: theme.colors.tabInactive,
        tabBarStyle: {
          backgroundColor: theme.colors.background,
          borderTopColor: theme.colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.shop'),
          tabBarAccessibilityLabel: t('a11y.shop'),
          tabBarIcon: ({ focused }) => (
            <Icon
              name={focused ? 'home' : 'home-outline'}
              color={focused ? 'tabActive' : 'tabInactive'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="product/[id]"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t('nav.account'),
          tabBarAccessibilityLabel: t('a11y.account'),
          tabBarIcon: ({ focused }) => (
            <Icon
              name={focused ? 'person' : 'person-outline'}
              color={focused ? 'tabActive' : 'tabInactive'}
            />
          ),
        }}
      />
    </Tabs>
  );
}
