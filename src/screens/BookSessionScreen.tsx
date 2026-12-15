import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '@/components/AuthContext';
import { useSessions } from '@/hooks/useSessions';
import { createBooking } from '@/services/bookingsApi';
import { RootStackParamList } from '@/types/navigation';

type BookSessionRouteProp = RouteProp<RootStackParamList, 'BookSession'>;
type RootNavProp = NativeStackNavigationProp<RootStackParamList>;

export function BookSessionScreen() {
  const route = useRoute<BookSessionRouteProp>();
  const navigation = useNavigation<RootNavProp>();
  const { sessionId } = route.params;

  const auth = useAuth() as {
    user?: { id?: string } | null;
    session?: { user?: { id?: string } } | null;
  };
  const userId = auth.user?.id ?? auth.session?.user?.id ?? null;

 const { sessions = [], loading: loadingSessions } = useSessions();

const normalizedSessionId = String(sessionId ?? '').trim().toLowerCase();
const session = sessions.find(
  (item) => String(item.id ?? '').trim().toLowerCase() === normalizedSessionId
);
console.log('BookSessionScreen debug:', {
    sessionId,
    loadingSessions,
    sessionsCount: sessions.length,
    sessionIds: sessions.map((s) => s.id),
  });

  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(false);

  async function handleConfirmBooking() {
    setError('');

    if (!userId) {
      setError('You must be signed in to book a session.');
      return;
    }

    if (!session) {
      setError('Session details could not be found.');
      return;
    }

    setSubmitting(true);
    try {
      await createBooking({
        sessionId: session.id,
        userId,
        notes,
      });
      setBooked(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not complete booking.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingSessions) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1E1B4B" />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Session not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Book Session</Text>
      <Text style={styles.subtitle}>Confirm your slot for this tutoring session.</Text>

      <View style={styles.card}>
        <Text style={styles.subject}>{session.subject}</Text>
        <Text style={styles.meta}>Tutor: {session.tutor}</Text>
        {session.day || session.start_time || session.end_time ? (
          <Text style={styles.meta}>
            Schedule:{' '}
            {[session.day, [session.start_time, session.end_time].filter(Boolean).join(' – ')]
              .filter(Boolean)
              .join(', ')}
          </Text>
        ) : null}
        {session.room ? <Text style={styles.meta}>Room: {session.room}</Text> : null}
      </View>

      <Text style={styles.label}>Notes for Tutor (Optional)</Text>
      <TextInput
        style={styles.input}
        value={notes}
        onChangeText={setNotes}
        placeholder="Topics or questions you want to cover..."
        multiline
        numberOfLines={3}
        editable={!submitting && !booked}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {booked ? (
        <Text style={styles.successText}>
          Booking confirmed! You can view it in your bookings tab.
        </Text>
      ) : null}

      {!booked ? (
        <Pressable
          style={[styles.button, submitting && styles.buttonDisabled]}
          onPress={handleConfirmBooking}
          disabled={submitting}
        >
          <Text style={styles.buttonText}>
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </Text>
        </Pressable>
      ) : (
        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Tabs')}
        >
          <Text style={styles.buttonText}>Back to App</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F8FAFC',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 16,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  subject: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  meta: {
    fontSize: 14,
    color: '#334155',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 16,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    backgroundColor: '#FFFFFF',
    textAlignVertical: 'top',
    minHeight: 80,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#1E1B4B',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    marginTop: 10,
  },
  successText: {
    color: '#15803D',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
});