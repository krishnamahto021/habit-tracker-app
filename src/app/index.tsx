import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { isCompletedToday } from '@/lib/habits/streak';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const router = useRouter();
  const { todayHabits, loading, error, completeHabit, refresh } = useHabits();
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

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        {error ? (
          <ThemedText style={styles.error}>{error}</ThemedText>
        ) : null}

        <FlatList
          data={todayHabits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={todayHabits.length === 0 ? styles.emptyList : styles.list}
          ListEmptyComponent={
            <ThemedView style={styles.empty}>
              <ThemedText type="subtitle">No habits for today</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Add a habit to start tracking streaks and reminders.
              </ThemedText>
            </ThemedView>
          }
          renderItem={({ item }) => {
            const done = isCompletedToday(item);
            return (
              <Pressable
                onPress={() => router.push(`/habit/${item.id}`)}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: colors.backgroundElement },
                  pressed && { opacity: 0.85 },
                ]}>
                <View style={styles.cardMain}>
                  <ThemedText style={styles.emoji}>{item.emoji}</ThemedText>
                  <View style={styles.cardText}>
                    <ThemedText style={{ fontWeight: '600' }}>{item.name}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {item.streak} day streak
                    </ThemedText>
                  </View>
                </View>
                <Pressable
                  onPress={() => completeHabit(item.id)}
                  disabled={done}
                  style={[
                    styles.doneButton,
                    {
                      backgroundColor: done ? colors.backgroundSelected : '#208AEF',
                    },
                  ]}>
                  <ThemedText
                    type="small"
                    style={{ color: done ? colors.textSecondary : '#ffffff' }}>
                    {done ? 'Done' : 'Mark done'}
                  </ThemedText>
                </Pressable>
              </Pressable>
            );
          }}
        />

        <Pressable
          onPress={() => router.push('/new')}
          style={[styles.fab, { backgroundColor: '#208AEF' }]}>
          <ThemedText style={styles.fabText}>+ New habit</ThemedText>
        </Pressable>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, paddingHorizontal: Spacing.three },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { gap: Spacing.two, paddingBottom: 100, paddingTop: Spacing.two },
  emptyList: { flexGrow: 1, paddingBottom: 100 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.two, paddingTop: 80 },
  card: {
    borderRadius: 12,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  cardMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  cardText: { flex: 1, gap: 4 },
  emoji: { fontSize: 28 },
  doneButton: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 8,
    minWidth: 72,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.four,
    left: Spacing.three,
    right: Spacing.three,
    borderRadius: 12,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  fabText: { color: '#ffffff', fontWeight: '600' },
  error: { color: '#e5484d', paddingTop: Spacing.two },
});
