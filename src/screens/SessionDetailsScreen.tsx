import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { getSessions } from '../services/sessionsApi';
import { useBookings } from '../components/BookingsContext';
import { TutorSession } from '../types/tutoring';
import { RootStackParamList } from '../types/navigation';
import { distanceMeters, formatTimeRange, nextOccurrence } from '../utils/schedule';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionDetails'>;

const MAX_DISTANCE_M = 100; // raise this while testing at home

type Notice = { kind: 'ok' | 'warn'; text: string } | null;

export default function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { bookings, cancel, checkIn } = useBookings();
  const [session, setSession] = useState<TutorSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    getSessions()
      .then((all) => setSession(all.find((s) => s.id === sessionId) ?? null))
      .finally(() => setLoading(false));
  }, [sessionId]);

  const booking = bookings.find((b) => b.session_id === sessionId);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} color="#1E1B4B" />;
  if (!session) return <Text style={styles.empty}>Session not found.</Text>;

  const onCheckIn = async () => {
    setNotice(null);
    if (!booking) return;
    if (session.lat == null || session.lng == null) {
      setNotice({ kind: 'warn', text: 'This session has no location set.' });
      return;
    }
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setNotice({ kind: 'warn', text: 'Location permission is needed to check in.' });
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const dist = distanceMeters(pos.coords.latitude, pos.coords.longitude, session.lat, session.lng);
      if (dist > MAX_DISTANCE_M) {
        setNotice({ kind: 'warn', text: `You are ${Math.round(dist)} m away. Move closer to check in.` });
        return;
      }
      const err = await checkIn(booking.id);
      setNotice(err ? { kind: 'warn', text: err } : { kind: 'ok', text: 'You are checked in.' });
    } catch {
      setNotice({ kind: 'warn', text: 'Could not read your location. Try again.' });
    }
  };

  const onRemind = async () => {
    setNotice(null);
    try {
      const perm = await Notifications.requestPermissionsAsync();
      if (perm.status !== 'granted') {
        setNotice({ kind: 'warn', text: 'Allow notifications to get a reminder.' });
        return;
      }
      const start = nextOccurrence(session.day, session.start_time);
      let when = start ? new Date(start.getTime() - 15 * 60000) : null;
      if (!when || when.getTime() <= Date.now()) when = new Date(Date.now() + 5000);
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Session reminder', body: `${session.subject} starts soon.` },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
      });
      setNotice({ kind: 'ok', text: 'Reminder set.' });
    } catch {
      setNotice({ kind: 'warn', text: 'Reminders are not supported on this device.' });
    }
  };

  const onCancel = async () => {
    if (!booking) return;
    if (!confirmCancel) {
      setConfirmCancel(true);
      return;
    }
    const err = await cancel(booking.id);
    if (err) setNotice({ kind: 'warn', text: err });
    else navigation.goBack();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16 }}>
      <View style={[styles.hero, { backgroundColor: session.color }]}>
        <Text style={styles.heroLetter}>{session.subject.charAt(0).toUpperCase()}</Text>
      </View>

      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.meta}>
        {session.category}
        {session.seats != null ? ` · ${session.seats} seats` : ''}
      </Text>
      {!!session.description && <Text style={styles.desc}>{session.description}</Text>}

      <View style={styles.panel}>
        <Text style={styles.k}>Tutor</Text>
        <Text style={styles.v}>{session.tutor}</Text>
        <Text style={styles.k}>When</Text>
        <Text style={styles.v}>{formatTimeRange(session) || 'To be announced'}</Text>
        <Text style={styles.k}>Where</Text>
        <Text style={styles.v}>{session.room ?? 'To be announced'}</Text>
      </View>

      {booking ? (
        <>
          <Text style={styles.booked}>
            {booking.checked_in ? 'You are checked in.' : 'You booked this session.'}
          </Text>
          <View style={styles.row}>
            <Pressable
              style={[styles.btn, styles.navy, booking.checked_in && { opacity: 0.5 }]}
              onPress={onCheckIn}
              disabled={booking.checked_in}
            >
              <Text style={styles.btnText}>{booking.checked_in ? 'Checked in' : 'Check in'}</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.yellow]} onPress={onRemind}>
              <Text style={[styles.btnText, { color: '#1E1B4B' }]}>Remind me</Text>
            </Pressable>
          </View>
          {notice && (
            <Text style={[styles.notice, notice.kind === 'ok' ? styles.noticeOk : styles.noticeWarn]}>
              {notice.text}
            </Text>
          )}
          <Pressable style={styles.cancel} onPress={onCancel}>
            <Text style={styles.cancelText}>{confirmCancel ? 'Tap again to confirm' : 'Cancel booking'}</Text>
          </Pressable>
        </>
      ) : (
        <Pressable
          style={[styles.btn, styles.navy, { marginTop: 16 }]}
          onPress={() => navigation.navigate('BookSession', { sessionId })}
        >
          <Text style={styles.btnText}>Book this session</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F4FA' },
  empty: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  hero: { height: 110, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  heroLetter: { fontSize: 52, color: '#fff', fontWeight: '800' },
  title: { fontSize: 22, fontWeight: '800', color: '#111827' },
  meta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  desc: { fontSize: 13, color: '#374151', marginTop: 8, lineHeight: 19 },
  panel: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginTop: 14 },
  k: { fontSize: 11, color: '#6B7280', marginTop: 6 },
  v: { fontSize: 14, fontWeight: '700', color: '#111827' },
  booked: { color: '#047857', fontWeight: '700', textAlign: 'center', marginTop: 16, marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  navy: { backgroundColor: '#1E1B4B' },
  yellow: { backgroundColor: '#F5A623' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  notice: { marginTop: 10, padding: 10, borderRadius: 8, fontSize: 12, textAlign: 'center' },
  noticeWarn: { backgroundColor: '#FEF3C7', color: '#92400E' },
  noticeOk: { backgroundColor: '#D1FAE5', color: '#065F46' },
  cancel: { marginTop: 12, borderWidth: 1.5, borderColor: '#DC2626', borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  cancelText: { color: '#DC2626', fontWeight: '700', fontSize: 14 },
});