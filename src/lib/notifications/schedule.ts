import * as Notifications from 'expo-notifications';

import { jsWeekdayToExpo } from '@/lib/habits/dates';
import type { Habit } from '@/lib/habits/types';

import { isNotificationsGranted, REMINDER_CHANNEL_ID } from './setup';

function buildContent(habit: Habit): Notifications.NotificationContentInput {
  return {
    title: `Time for ${habit.name} ${habit.emoji}`,
    body: 'Tap to log it.',
    data: {
      screen: '/habit',
      habitId: habit.id,
    },
    sound: 'default',
  };
}

async function scheduleDaily(habit: Habit): Promise<string> {
  const { hour, minute } = habit.frequency;
  return Notifications.scheduleNotificationAsync({
    content: buildContent(habit),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: REMINDER_CHANNEL_ID,
    },
  });
}

async function scheduleWeekly(habit: Habit, weekday: number): Promise<string> {
  const { hour, minute } = habit.frequency;
  return Notifications.scheduleNotificationAsync({
    content: buildContent(habit),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: jsWeekdayToExpo(weekday),
      hour,
      minute,
      channelId: REMINDER_CHANNEL_ID,
    },
  });
}

export async function scheduleHabitReminders(habit: Habit): Promise<string[]> {
  const granted = await isNotificationsGranted();
  if (!granted) return [];

  const ids: string[] = [];

  if (habit.frequency.kind === 'daily') {
    ids.push(await scheduleDaily(habit));
  } else {
    for (const weekday of habit.frequency.weekdays) {
      ids.push(await scheduleWeekly(habit, weekday));
    }
  }

  return ids;
}

export async function cancelHabitReminders(ids: string[]): Promise<void> {
  await Promise.all(
    ids.map(async (id) => {
      try {
        await Notifications.cancelScheduledNotificationAsync(id);
      } catch {
        return;
      }
    }),
  );
}

export async function rescheduleHabitReminders(
  habit: Habit,
  previousIds: string[],
): Promise<string[]> {
  await cancelHabitReminders(previousIds);
  return scheduleHabitReminders(habit);
}
