import { isToday, isYesterday, toDateKey } from './dates';
import type { Habit } from './types';

export function normalizeStreak(habit: Habit): Habit {
  if (!habit.lastCompletedISO) {
    return habit.streak === 0 ? habit : { ...habit, streak: 0 };
  }
  if (isToday(habit.lastCompletedISO) || isYesterday(habit.lastCompletedISO)) {
    return habit;
  }
  return { ...habit, streak: 0 };
}

export function completeHabit(habit: Habit): Habit {
  if (isToday(habit.lastCompletedISO)) {
    return habit;
  }
  const today = toDateKey();
  let streak = 1;
  if (isYesterday(habit.lastCompletedISO)) {
    streak = habit.streak + 1;
  }
  return { ...habit, streak, lastCompletedISO: today };
}

export function isCompletedToday(habit: Habit): boolean {
  return isToday(habit.lastCompletedISO);
}
