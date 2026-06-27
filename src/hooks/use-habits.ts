import { useCallback, useEffect, useState } from 'react';

import { isDueToday } from '@/lib/habits/dates';
import { completeHabit as applyCompletion, normalizeStreak } from '@/lib/habits/streak';
import {
  deleteHabit as removeHabit,
  getHabits,
  persistHabit,
  saveHabit,
  updateHabit,
} from '@/lib/habits/storage';
import type { Habit, HabitInput } from '@/lib/habits/types';
import {
  cancelHabitReminders,
  rescheduleHabitReminders,
  scheduleHabitReminders,
} from '@/lib/notifications/schedule';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const data = await getHabits();
      setHabits(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load habits');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addHabit = useCallback(
    async (input: HabitInput) => {
      let habit = await saveHabit(input);
      const notificationIds = await scheduleHabitReminders(habit);
      if (notificationIds.length > 0) {
        habit = { ...habit, notificationIds };
        await persistHabit(habit);
      }
      await refresh();
      return habit;
    },
    [refresh],
  );

  const editHabit = useCallback(
    async (habit: Habit) => {
      const previousIds = [...habit.notificationIds];
      const notificationIds = await rescheduleHabitReminders(habit, previousIds);
      const updated = { ...habit, notificationIds };
      await updateHabit(updated);
      await refresh();
      return updated;
    },
    [refresh],
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      const habitsList = await getHabits();
      const target = habitsList.find((h) => h.id === id);
      if (target) {
        await cancelHabitReminders(target.notificationIds);
      }
      await removeHabit(id);
      await refresh();
    },
    [refresh],
  );

  const completeHabit = useCallback(
    async (id: string) => {
      const habitsList = await getHabits();
      const target = habitsList.find((h) => h.id === id);
      if (!target) return;
      const updated = applyCompletion(normalizeStreak(target));
      await updateHabit(updated);
      await refresh();
    },
    [refresh],
  );

  const todayHabits = habits.filter((h) => isDueToday(h.frequency));

  return {
    habits,
    todayHabits,
    loading,
    error,
    refresh,
    addHabit,
    editHabit,
    deleteHabit,
    completeHabit,
  };
}

export function useHabit(id: string | undefined) {
  const { habits, loading, error, refresh, editHabit, deleteHabit, completeHabit } = useHabits();
  const habit = habits.find((h) => h.id === id);

  return {
    habit,
    loading,
    error,
    refresh,
    editHabit,
    deleteHabit,
    completeHabit,
  };
}
