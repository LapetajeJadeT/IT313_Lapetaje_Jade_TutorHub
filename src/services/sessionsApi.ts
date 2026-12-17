import { supabase } from '@/supabase';
import { TutorSession } from '@/types/tutoring';

type SupabaseSessionRow = {
  id: string | number;
  title?: string | null;
  subject?: string | null;
  tutor_name?: string | null;
  tutor?: string | null;
  student_name?: string | null;
  scheduled_at?: string | null;
  day?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  category?: string | null;
  description?: string | null;
  room?: string | null;
  seats?: number | null;
  color?: string | null;
  status?: string | null;
  notes?: string | null;
};

function formatSchedule(scheduledAt?: string | null) {
  if (!scheduledAt) {
    return { day: undefined, start_time: undefined };
  }

  const date = new Date(scheduledAt);
  if (Number.isNaN(date.getTime())) {
    return { day: undefined, start_time: undefined };
  }

  return {
    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
    start_time: date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
  };
}

function mapSessionRow(row: SupabaseSessionRow): TutorSession {
  const { day, start_time } = formatSchedule(row.scheduled_at);

  return {
    id: String(row.id),
    subject: (row.subject ?? row.title ?? 'Untitled Session').trim(),
    tutor: (row.tutor_name ?? row.tutor ?? 'TBA').trim(),
    category: row.category ?? 'Tutoring',
    description: (row.description ?? row.notes ?? '').trim() || undefined,
    day: row.day ?? day,
    start_time: row.start_time ?? start_time,
    end_time: row.end_time ?? undefined,
    room: row.room ?? undefined,
    seats: row.seats ?? undefined,
    color: row.color ?? '#1E1B4B',
  };
}

export async function getSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase.from('sessions').select('*');

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as SupabaseSessionRow[]).map(mapSessionRow);
}