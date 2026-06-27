import AsyncStorage from '@react-native-async-storage/async-storage';

import { normalizeStreak } from './streak';
import type { Habit, HabitInput } from './types';

const STORAGE_KEY = '@habits';

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

async function readRaw(): Promise<Habit[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw) as Habit[];
  return parsed.map(normalizeStreak);
}

async function writeAll(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

export async function getHabits(): Promise<Habit[]> {
  return readRaw();
}

export async function getHabit(id: string): Promise<Habit | null> {
  const habits = await readRaw();
  return habits.find((h) => h.id === id) ?? null;
}

export async function saveHabit(input: HabitInput): Promise<Habit> {
  const habit: Habit = {
    id: createId(),
    name: input.name.trim(),
    emoji: input.emoji,
    frequency: input.frequency,
    notificationIds: [],
    streak: 0,
    lastCompletedISO: null,
  };
  const habits = await readRaw();
  habits.push(habit);
  await writeAll(habits);
  return habit;
}

export async function updateHabit(habit: Habit): Promise<Habit> {
  const habits = await readRaw();
  const index = habits.findIndex((h) => h.id === habit.id);
  if (index === -1) throw new Error('Habit not found');
  habits[index] = habit;
  await writeAll(habits);
  return habit;
}

export async function deleteHabit(id: string): Promise<Habit | null> {
  const habits = await readRaw();
  const index = habits.findIndex((h) => h.id === id);
  if (index === -1) return null;
  const [removed] = habits.splice(index, 1);
  await writeAll(habits);
  return removed;
}

export async function persistHabit(habit: Habit): Promise<Habit> {
  return updateHabit(habit);
}
