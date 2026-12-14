import { INITIAL_SESSIONS } from '@/data/sessions';
import { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  return INITIAL_SESSIONS;
}