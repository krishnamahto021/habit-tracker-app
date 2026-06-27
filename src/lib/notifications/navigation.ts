export type NotificationRoute = {
  habitId: string;
};

export function parseNotificationData(data: unknown): NotificationRoute | null {
  if (!data || typeof data !== 'object') return null;
  const record = data as Record<string, unknown>;
  if (record.screen !== '/habit') return null;
  if (typeof record.habitId !== 'string' || record.habitId.length === 0) return null;
  return { habitId: record.habitId };
}
