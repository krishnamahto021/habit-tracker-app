import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePushNotifications } from '@/hooks/use-push-notifications';

function StatusBadge({ status }: { status: string }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const tone =
    status === 'granted' ? '#30a46c' : status === 'denied' ? '#e5484d' : colors.textSecondary;

  return (
    <View style={[styles.badge, { backgroundColor: colors.backgroundElement }]}>
      <ThemedText style={{ color: tone, fontWeight: '600', textTransform: 'capitalize' }}>
        {status}
      </ThemedText>
    </View>
  );
}

export default function SettingsScreen() {
  const {
    permissionStatus,
    expoPushToken,
    tokenError,
    registering,
    requestPermission,
    register,
    copyToken,
    openNotificationSettings,
  } = usePushNotifications();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="subtitle">Notifications</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Local reminders schedule on this device. Push notifications require a development build,
            not Expo Go.
          </ThemedText>

          <View style={styles.section}>
            <ThemedText type="smallBold">Permission status</ThemedText>
            <StatusBadge status={permissionStatus} />
          </View>

          {permissionStatus !== 'granted' ? (
            <Pressable
              onPress={requestPermission}
              style={[styles.primaryButton, registering && { opacity: 0.6 }]}>
              {registering ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.primaryButtonText}>Request permission</ThemedText>
              )}
            </Pressable>
          ) : null}

          {permissionStatus === 'denied' ? (
            <View style={[styles.deniedBox, { backgroundColor: colors.backgroundElement }]}>
              <ThemedText type="small" themeColor="textSecondary">
                Notifications are blocked. Open system settings to enable them for habit reminders
                and push messages.
              </ThemedText>
              <Pressable onPress={openNotificationSettings} style={styles.secondaryButton}>
                <ThemedText style={{ color: '#208AEF' }}>Open system settings</ThemedText>
              </Pressable>
            </View>
          ) : null}

          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Push token
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Register to receive server push notifications. Send test pushes from expo.dev/notifications
            or the example script in the repo.
          </ThemedText>

          <Pressable
            onPress={register}
            disabled={registering || permissionStatus === 'denied'}
            style={[
              styles.primaryButton,
              (registering || permissionStatus === 'denied') && { opacity: 0.6 },
            ]}>
            {registering ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.primaryButtonText}>Register for push</ThemedText>
            )}
          </Pressable>

          {tokenError ? <ThemedText style={styles.error}>{tokenError}</ThemedText> : null}

          {expoPushToken ? (
            <View style={[styles.tokenBox, { backgroundColor: colors.backgroundElement }]}>
              <ThemedText type="small" themeColor="textSecondary">
                Expo Push Token
              </ThemedText>
              <ThemedText style={styles.token} selectable>
                {expoPushToken}
              </ThemedText>
              <Pressable onPress={copyToken} style={styles.secondaryButton}>
                <ThemedText style={{ color: '#208AEF' }}>Copy token</ThemedText>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: { padding: Spacing.three, gap: Spacing.two, paddingBottom: Spacing.six },
  section: { gap: Spacing.one },
  sectionTitle: { marginTop: Spacing.two },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 8,
  },
  deniedBox: { borderRadius: 12, padding: Spacing.three, gap: Spacing.two },
  primaryButton: {
    backgroundColor: '#208AEF',
    borderRadius: 12,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontWeight: '600' },
  secondaryButton: { alignItems: 'center', paddingVertical: Spacing.two },
  tokenBox: { borderRadius: 12, padding: Spacing.three, gap: Spacing.two },
  token: { fontFamily: 'monospace', fontSize: 12 },
  error: { color: '#e5484d' },
});
