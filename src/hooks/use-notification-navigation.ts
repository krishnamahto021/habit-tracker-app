import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

import { parseNotificationData } from '@/lib/notifications/navigation';

function navigateFromResponse(
  router: ReturnType<typeof useRouter>,
  response: Notifications.NotificationResponse | null,
) {
  if (!response) return;
  const route = parseNotificationData(response.notification.request.content.data);
  if (route) {
    router.push(`/habit/${route.habitId}`);
    return;
  }
  router.push('/');
}

export function useNotificationNavigation() {
  const router = useRouter();
  const handledColdStart = useRef(false);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      navigateFromResponse(router, response);
    });

    if (!handledColdStart.current) {
      handledColdStart.current = true;
      Notifications.getLastNotificationResponseAsync().then((response) => {
        navigateFromResponse(router, response);
      });
    }

    return () => sub.remove();
  }, [router]);
}
