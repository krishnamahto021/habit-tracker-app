import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useHabit } from '@/hooks/use-habits';
import { formatReminderTime } from '@/lib/habits/dates';
import { isCompletedToday } from '@/lib/habits/streak';
import { WEEKDAY_LABELS } from '@/lib/habits/types';

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { habit, loading, completeHabit, deleteHabit, refresh } = useHabit(id);
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (!habit) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="subtitle">Habit not found</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.muted}>
          It may have been deleted or the link is invalid.
        </ThemedText>
        <Pressable onPress={() => router.replace('/')} style={styles.linkButton}>
          <ThemedText style={{ color: '#208AEF' }}>Go home</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const done = isCompletedToday(habit);
  const frequencyLabel =
    habit.frequency.kind === 'daily'
      ? 'Daily'
      : habit.frequency.weekdays.map((d) => WEEKDAY_LABELS[d]).join(', ');

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <View style={styles.hero}>
          <ThemedText style={styles.emoji}>{habit.emoji}</ThemedText>
          <ThemedText type="title">{habit.name}</ThemedText>
          <ThemedText type="subtitle">{habit.streak} day streak</ThemedText>
        </View>

        <View style={[styles.section, { backgroundColor: colors.backgroundElement }]}>
          <Row label="Reminder" value={formatReminderTime(habit.frequency)} />
          <Row label="Frequency" value={frequencyLabel} />
          <Row
            label="Last completed"
            value={habit.lastCompletedISO ?? 'Never'}
          />
          <Row
            label="Scheduled reminders"
            value={String(habit.notificationIds.length)}
          />
        </View>

        <Pressable
          onPress={() => completeHabit(habit.id)}
          disabled={done}
          style={[
            styles.primaryButton,
            { backgroundColor: done ? colors.backgroundSelected : '#208AEF' },
          ]}>
          <ThemedText style={{ color: done ? colors.textSecondary : '#fff', fontWeight: '600' }}>
            {done ? 'Completed today' : 'Mark done for today'}
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => router.push({ pathname: '/new', params: { id: habit.id } })}
          style={[styles.secondaryButton, { borderColor: colors.backgroundSelected }]}>
          <ThemedText>Edit habit</ThemedText>
        </Pressable>

        <Pressable
          onPress={async () => {
            await deleteHabit(habit.id);
            router.replace('/');
          }}
          style={styles.deleteButton}>
          <ThemedText style={{ color: '#e5484d' }}>Delete habit</ThemedText>
        </Pressable>
      </SafeAreaView>
    </ThemedView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText style={{ fontWeight: '600' }}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, padding: Spacing.three, gap: Spacing.three },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.two,
  },
  muted: { textAlign: 'center' },
  linkButton: { marginTop: Spacing.two },
  hero: { alignItems: 'center', gap: Spacing.one, paddingVertical: Spacing.three },
  emoji: { fontSize: 56 },
  section: { borderRadius: 12, padding: Spacing.three, gap: Spacing.two },
  row: { gap: 4 },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  secondaryButton: {
    borderRadius: 12,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    borderWidth: 1,
  },
  deleteButton: { alignItems: 'center', paddingVertical: Spacing.two },
});
