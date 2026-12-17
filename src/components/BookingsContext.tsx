import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Booking } from '../types/tutoring';
import { useAuth } from './AuthContext';

type BookingsValue = {
  bookings: Booking[];
  refresh: () => Promise<void>;
  book: (sessionId: number, studentId: string, topic: string) => Promise<string | null>;
  cancel: (bookingId: number) => Promise<string | null>;
  checkIn: (bookingId: number) => Promise<string | null>;
};

const BookingsContext = createContext<BookingsValue | undefined>(undefined);

export function BookingsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);

  const refresh = useCallback(async () => {
    if (!user) {
      setBookings([]);
      return;
    }
    const { data } = await supabase
      .from('bookings')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setBookings((data ?? []) as Booking[]);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const book = async (sessionId: number, studentId: string, topic: string) => {
    if (!user) return 'You need to log in first.';
    if (bookings.some((b) => b.session_id === sessionId)) return 'You already booked this session.';
    const { error } = await supabase
      .from('bookings')
      .insert({ user_id: user.id, session_id: sessionId, student_id: studentId, topic, checked_in: false });
    if (error) return error.message;
    await refresh();
    return null;
  };

  const cancel = async (bookingId: number) => {
    const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
    if (error) return error.message;
    await refresh();
    return null;
  };

  const checkIn = async (bookingId: number) => {
    const { error } = await supabase.from('bookings').update({ checked_in: true }).eq('id', bookingId);
    if (error) return error.message;
    await refresh();
    return null;
  };

  return (
    <BookingsContext.Provider value={{ bookings, refresh, book, cancel, checkIn }}>
      {children}
    </BookingsContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) throw new Error('useBookings must be used inside BookingsProvider');
  return ctx;
}