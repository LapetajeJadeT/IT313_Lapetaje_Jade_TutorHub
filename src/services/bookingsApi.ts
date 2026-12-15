import { supabase } from '@/supabase';

export interface CreateBookingInput {
  sessionId: string;
  userId: string;
  notes?: string;
}

export async function createBooking({ sessionId, userId, notes }: CreateBookingInput) {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: sessionId.trim(),
      user_id: userId,
      notes: notes?.trim() || null,
      status: 'confirmed',
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}