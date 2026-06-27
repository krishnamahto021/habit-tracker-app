import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { initNotifications, requestNotificationPermissions } from './setup';

export type PushRegistrationResult =
  | { ok: true; token: string }
  | { ok: false; reason: string };

export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  await initNotifications();

  if (!Device.isDevice) {
    return { ok: false, reason: 'Push notifications require a physical device.' };
  }

  const permission = await requestNotificationPermissions();
  if (permission !== 'granted') {
    return { ok: false, reason: 'Notification permission was not granted.' };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#208AEF',
    });
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    return {
      ok: false,
      reason: 'Missing EAS project ID. Run eas init and add extra.eas.projectId to app config.',
    };
  }

  try {
    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    return { ok: true, token: token.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to register for push.';
    return { ok: false, reason: message };
  }
}
