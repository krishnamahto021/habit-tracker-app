import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

export const REMINDER_CHANNEL_ID = 'habit-reminders';

export type PermissionState = 'granted' | 'denied' | 'undetermined';

let initialized = false;

export async function initNotifications(): Promise<void> {
  if (initialized) return;
  initialized = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: 'Habit Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#208AEF',
      sound: 'default',
    });
  }
}

export async function getPermissionStatus(): Promise<PermissionState> {
  const settings = await Notifications.getPermissionsAsync();
  if (Platform.OS === 'ios') {
    const ios = settings.ios?.status;
    if (ios === Notifications.IosAuthorizationStatus.DENIED) return 'denied';
    if (
      ios === Notifications.IosAuthorizationStatus.AUTHORIZED ||
      ios === Notifications.IosAuthorizationStatus.PROVISIONAL ||
      ios === Notifications.IosAuthorizationStatus.EPHEMERAL
    ) {
      return 'granted';
    }
    return 'undetermined';
  }
  if (settings.granted) return 'granted';
  if (settings.canAskAgain === false) return 'denied';
  if (settings.status === 'denied') return 'denied';
  return 'undetermined';
}

export async function requestNotificationPermissions(): Promise<PermissionState> {
  await initNotifications();
  const settings = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
    },
  });
  if (Platform.OS === 'ios') {
    const ios = settings.ios?.status;
    if (ios === Notifications.IosAuthorizationStatus.DENIED) return 'denied';
    if (
      ios === Notifications.IosAuthorizationStatus.AUTHORIZED ||
      ios === Notifications.IosAuthorizationStatus.PROVISIONAL ||
      ios === Notifications.IosAuthorizationStatus.EPHEMERAL
    ) {
      return 'granted';
    }
    return 'undetermined';
  }
  if (settings.granted) return 'granted';
  if (settings.canAskAgain === false) return 'denied';
  return 'undetermined';
}

export async function openNotificationSettings(): Promise<void> {
  await Linking.openSettings();
}

export async function isNotificationsGranted(): Promise<boolean> {
  return (await getPermissionStatus()) === 'granted';
}
