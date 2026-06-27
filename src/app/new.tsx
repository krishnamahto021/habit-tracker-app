import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useHabits } from '@/hooks/use-habits';
import type { Frequency, Habit } from '@/lib/habits/types';
import { EMOJI_PRESETS, WEEKDAY_LABELS } from '@/lib/habits/types';

export default function HabitFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { habits, loading, addHabit, editHabit, deleteHabit } = useHabits();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const existing = useMemo(
    () => (id ? habits.find((h) => h.id === id) : undefined),
    [habits, id],
  );

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_PRESETS[0]);
  const [kind, setKind] = useState<'daily' | 'weekly'>('daily');
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [time, setTime] = useState(new Date(2026, 0, 1, 9, 0));
  const [showPicker, setShowPicker] = useState(Platform.OS === 'ios');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setName(existing.name);
    setEmoji(existing.emoji);
    setKind(existing.frequency.kind);
    if (existing.frequency.kind === 'weekly') {
      setWeekdays(existing.frequency.weekdays);
    }
    setTime(
      new Date(
        2026,
        0,
        1,
        existing.frequency.hour,
        existing.frequency.minute,
      ),
    );
  }, [existing]);

  const buildFrequency = (): Frequency => {
    const hour = time.getHours();
    const minute = time.getMinutes();
    if (kind === 'daily') {
      return { kind: 'daily', hour, minute };
    }
    return { kind: 'weekly', weekdays: [...weekdays].sort(), hour, minute };
  };

  const toggleWeekday = (day: number) => {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Enter a habit name.');
      return;
    }
    if (kind === 'weekly' && weekdays.length === 0) {
      Alert.alert('Weekdays required', 'Select at least one weekday.');
      return;
    }

    setSaving(true);
    try {
      const frequency = buildFrequency();
      if (existing) {
        const updated: Habit = { ...existing, name: name.trim(), emoji, frequency };
        await editHabit(updated);
      } else {
        await addHabit({ name: name.trim(), emoji, frequency });
      }
      router.back();
    } catch {
      Alert.alert('Save failed', 'Could not save habit.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert('Delete habit', `Delete "${existing.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteHabit(existing.id);
          router.replace('/');
        },
      },
    ]);
  };

  if (loading && id) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.form}>
          <ThemedText type="small" themeColor="textSecondary">
            Name
          </ThemedText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Drink Water"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { color: colors.text, borderColor: colors.backgroundSelected }]}
          />

          <ThemedText type="small" themeColor="textSecondary">
            Emoji
          </ThemedText>
          <View style={styles.emojiRow}>
            {EMOJI_PRESETS.map((item) => (
              <Pressable
                key={item}
                onPress={() => setEmoji(item)}
                style={[
                  styles.emojiChip,
                  {
                    backgroundColor:
                      emoji === item ? colors.backgroundSelected : colors.backgroundElement,
                  },
                ]}>
                <ThemedText style={styles.emojiChipText}>{item}</ThemedText>
              </Pressable>
            ))}
          </View>

          <ThemedText type="small" themeColor="textSecondary">
            Frequency
          </ThemedText>
          <View style={styles.row}>
            {(['daily', 'weekly'] as const).map((value) => (
              <Pressable
                key={value}
                onPress={() => setKind(value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      kind === value ? '#208AEF' : colors.backgroundElement,
                  },
                ]}>
                <ThemedText style={{ color: kind === value ? '#fff' : colors.text }}>
                  {value === 'daily' ? 'Daily' : 'Weekly'}
                </ThemedText>
              </Pressable>
            ))}
          </View>

          {kind === 'weekly' ? (
            <>
              <ThemedText type="small" themeColor="textSecondary">
                Weekdays
              </ThemedText>
              <View style={styles.weekdayRow}>
                {WEEKDAY_LABELS.map((label, index) => (
                  <Pressable
                    key={label}
                    onPress={() => toggleWeekday(index)}
                    style={[
                      styles.weekdayChip,
                      {
                        backgroundColor: weekdays.includes(index)
                          ? '#208AEF'
                          : colors.backgroundElement,
                      },
                    ]}>
                    <ThemedText
                      style={{
                        color: weekdays.includes(index) ? '#fff' : colors.text,
                        fontSize: 12,
                      }}>
                      {label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}

          <ThemedText type="small" themeColor="textSecondary">
            Reminder time
          </ThemedText>
          {Platform.OS === 'android' ? (
            <Pressable
              onPress={() => setShowPicker(true)}
              style={[styles.input, { borderColor: colors.backgroundSelected }]}>
              <ThemedText>
                {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </ThemedText>
            </Pressable>
          ) : null}
          {showPicker ? (
            <DateTimePicker
              value={time}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(_, selected) => {
                if (Platform.OS === 'android') setShowPicker(false);
                if (selected) setTime(selected);
              }}
            />
          ) : null}

          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={[styles.primaryButton, saving && { opacity: 0.6 }]}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.primaryButtonText}>
                {existing ? 'Save changes' : 'Create habit'}
              </ThemedText>
            )}
          </Pressable>

          {existing ? (
            <Pressable onPress={handleDelete} style={styles.deleteButton}>
              <ThemedText style={styles.deleteText}>Delete habit</ThemedText>
            </Pressable>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  form: { padding: Spacing.three, gap: Spacing.two, paddingBottom: Spacing.six },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one },
  emojiChip: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiChipText: { fontSize: 22 },
  row: { flexDirection: 'row', gap: Spacing.two },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 10,
  },
  weekdayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one },
  weekdayChip: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 8,
    minWidth: 40,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#208AEF',
    borderRadius: 12,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  primaryButtonText: { color: '#fff', fontWeight: '600' },
  deleteButton: { alignItems: 'center', paddingVertical: Spacing.two },
  deleteText: { color: '#e5484d' },
});
