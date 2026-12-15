export type Category =
  | 'Programming'
  | 'Math'
  | 'Science'
  | 'Languages'
  | 'Business';

export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export type TutorSession = {
  id: string;
  title?: string;
  subject: string;
  tutor_name?: string;
  tutor?: string;
  category?: Category;
  description?: string;
  scheduled_at?: string;
  day?: Day;
  start_time?: string;
  end_time?: string;
  room?: string;
  lat?: number;
  lng?: number;
  seats?: number;
  color?: string;
  status?: string;
};

export type Booking = {
  id: number | string;
  user_id: string;
  session_id: string;
  student_id?: string;
  topic?: string;
  notes?: string | null;
  status?: string;
  checked_in?: boolean;
  created_at?: string;
};