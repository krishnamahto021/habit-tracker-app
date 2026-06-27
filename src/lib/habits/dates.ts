export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isToday(key: string | null): boolean {
  if (!key) return false;
  return key === toDateKey();
}

export function isYesterday(key: string | null): boolean {
  if (!key) return false;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return key === toDateKey(yesterday);
}

export function jsWeekdayToExpo(weekday: number): number {
  return weekday + 1;
}

export function isDueToday(frequency: import('./types').Frequency): boolean {
  const today = new Date().getDay();
  if (frequency.kind === 'daily') return true;
  return frequency.weekdays.includes(today);
}

export function formatReminderTime(frequency: import('./types').Frequency): string {
  const h = frequency.hour;
  const m = String(frequency.minute).padStart(2, '0');
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m} ${period}`;
}
