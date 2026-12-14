import { supabase } from '@/supabase';
import { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase.from('sessions').select('*');

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as TutorSession[];
}