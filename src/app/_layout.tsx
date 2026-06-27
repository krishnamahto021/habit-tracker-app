import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, useColorScheme } from 'react-native';

import { useNotificationNavigation } from '@/hooks/use-notification-navigation';
import { initNotifications } from '@/lib/notifications/setup';
import { ThemedText } from '@/components/themed-text';

function NotificationBootstrap() {
  useNotificationNavigation();
  useEffect(() => {
    initNotifications();
  }, []);
  return null;
}

function SettingsHeaderButton() {
  const router = useRouter();
  return (
    <Pressable onPress={() => router.push('/settings')} hitSlop={8} style={{ marginRight: 8 }}>
      <ThemedText type="default">Settings</ThemedText>
    </Pressable>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <NotificationBootstrap />
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: 'Today',
            headerRight: () => <SettingsHeaderButton />,
          }}
        />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="new" options={{ title: 'Habit', presentation: 'modal' }} />
        <Stack.Screen name="habit/[id]" options={{ title: 'Habit' }} />
      </Stack>
    </ThemeProvider>
  );
}
