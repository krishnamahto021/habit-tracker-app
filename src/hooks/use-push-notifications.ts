import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  getPermissionStatus,
  initNotifications,
  openNotificationSettings,
  requestNotificationPermissions,
  type PermissionState,
} from '@/lib/notifications/setup';
import { registerForPushNotificationsAsync } from '@/lib/notifications/push';

export function usePushNotifications() {
  const [permissionStatus, setPermissionStatus] = useState<PermissionState>('undetermined');
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);

  const syncPermission = useCallback(async () => {
    await initNotifications();
    setPermissionStatus(await getPermissionStatus());
  }, []);

  const register = useCallback(async () => {
    setRegistering(true);
    setTokenError(null);
    try {
      await syncPermission();
      const result = await registerForPushNotificationsAsync();
      if (result.ok) {
        setExpoPushToken(result.token);
      } else {
        setTokenError(result.reason);
      }
      await syncPermission();
    } finally {
      setRegistering(false);
    }
  }, [syncPermission]);

  const requestPermission = useCallback(async () => {
    const status = await requestNotificationPermissions();
    setPermissionStatus(status);
    if (status === 'granted') {
      await register();
    }
    return status;
  }, [register]);

  const copyToken = useCallback(async () => {
    if (!expoPushToken) return false;
    await Clipboard.setStringAsync(expoPushToken);
    return true;
  }, [expoPushToken]);

  useEffect(() => {
    syncPermission();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncPermission();
    });
    return () => sub.remove();
  }, [syncPermission]);

  return {
    permissionStatus,
    expoPushToken,
    tokenError,
    registering,
    register,
    requestPermission,
    copyToken,
    openNotificationSettings,
    syncPermission,
  };
}
