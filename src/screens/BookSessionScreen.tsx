import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import FormField from '../components/FormField';
import { useBookings } from '../components/BookingsContext';
import { getSessions } from '../services/sessionsApi';
import { TutorSession } from '../types/tutoring';
import { RootStackParamList } from '../types/navigation';
import { formatTimeRange, sessionsConflict } from '../utils/schedule';

type Props = NativeStackScreenProps<RootStackParamList, 'BookSession'>;

export default function BookSessionScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { bookings, book } = useBookings();
  const [sessions, setSessions] = useState<TutorSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    getSessions().then(setSessions).finally(() => setLoading(false));
  }, []);

  const session = sessions.find((s) => s.id === sessionId);

  const conflict = useMemo(() => {
    if (!session) return null;
    const bookedIds = bookings.map((b) => b.session_id);
    return sessions.find((s) => bookedIds.includes(s.id) && sessionsConflict(session, s)) ?? null;
  }, [session, sessions, bookings]);

  const idError = submitted && !/^\d{10}$/.test(studentId) ? 'A student ID has 10 digits.' : undefined;
  const topicError = submitted && topic.trim().length < 5 ? 'Describe the topic in at least 5 characters.' : undefined;

  const onSubmit = async () => {
    setSubmitted(true);
    setFormError(null);
    if (!/^\d{10}$/.test(studentId) || topic.trim().length < 5) return;
    setBusy(true);
    const err = await book(sessionId, studentId, topic.trim());
    setBusy(false);
    if (err) setFormError(err);
    else navigation.goBack();
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} color="#1E1B4B" />;
  if (!session) return <Text style={styles.empty}>Session not found.</Text>;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.sub}>{formatTimeRange(session)}</Text>

      {conflict && (
        <View style={styles.conflict}>
          <Text style={styles.conflictTitle}>Schedule conflict</Text>
          <Text style={styles.conflictText}>
            You already booked {conflict.subject} on {formatTimeRange(conflict)}.
          </Text>
        </View>
      )}

      <FormField
        label="Student ID"
        placeholder="10 digits"
        keyboardType="number-pad"
        maxLength={10}
        value={studentId}
        onChangeText={setStudentId}
        error={idError}
      />
      <FormField
        label="What do you need help with?"
        placeholder="e.g. Linked lists and queues"
        multiline
        style={{ minHeight: 90, textAlignVertical: 'top' }}
        value={topic}
        onChangeText={setTopic}
        error={topicError}
      />

      {!!formError && <Text style={styles.formError}>{formError}</Text>}

      <Pressable style={[styles.button, busy && { opacity: 0.7 }]} onPress={onSubmit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{conflict ? 'Book anyway' : 'Book session'}</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F4FA' },
  empty: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  title: { fontSize: 20, fontWeight: '800', color: '#111827' },
  sub: { fontSize: 12, color: '#6B7280', marginBottom: 14, marginTop: 2 },
  conflict: { backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: '#F5A623', borderRadius: 8, padding: 10, marginBottom: 16 },
  conflictTitle: { fontWeight: '800', color: '#92400E', fontSize: 12 },
  conflictText: { color: '#B45309', fontSize: 12, marginTop: 2 },
  formError: { color: '#DC2626', fontSize: 12, marginBottom: 8 },
  button: { backgroundColor: '#1E1B4B', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});