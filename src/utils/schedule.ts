import { TutorSession } from '@/types/tutoring';

export function toMinutes(t?: string | null): number | null {
  if (!t) return null;
  const m = t.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = m[3]?.toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

export function sessionsConflict(a: TutorSession, b: TutorSession): boolean {
  if (a.id === b.id || !a.day || a.day !== b.day) return false;
  const as = toMinutes(a.start_time);
  const bs = toMinutes(b.start_time);
  if (as === null || bs === null) return false;
  const ae = toMinutes(a.end_time) ?? as + 60;
  const be = toMinutes(b.end_time) ?? bs + 60;
  return as < be && bs < ae;
}

const DAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export function nextOccurrence(day?: string, start?: string): Date | null {
  const mins = toMinutes(start);
  const target = day ? DAY_INDEX[day] : undefined;
  if (mins === null || target === undefined) return null;
  const now = new Date();
  const d = new Date(now);
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  d.setDate(d.getDate() + ((target - now.getDay() + 7) % 7));
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 7);
  return d;
}

export function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatTimeRange(s: TutorSession): string {
  const parts = [s.day, s.start_time && s.end_time ? `${s.start_time} - ${s.end_time}` : s.start_time];
  return parts.filter(Boolean).join(' · ');
}