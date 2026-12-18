import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { supabase } from '../supabase';
type SessionDetailsRouteParams = {
  SessionDetails: {
    sessionId: string;
  };
};

export default function SessionDetailsScreen() {
  const route = useRoute<RouteProp<SessionDetailsRouteParams, 'SessionDetails'>>();
  const sessionId = route.params?.sessionId;

  const [session, setSession] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadSession() {
      if (!sessionId) {
        if (isActive) {
          setError('No session ID provided.');
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError(null);

      const { data, error: dbError } = await supabase
        .from('sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (!isActive) return;

      if (dbError) {
        setError(dbError.message);
        setSession(null);
      } else {
        setSession((data ?? null) as Record<string, unknown> | null);
      }
      setLoading(false);
    }

    void loadSession();

    return () => {
      isActive = false;
    };
  }, [sessionId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !session) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error ?? 'Session not found.'}</Text>
      </View>
    );
  }

  const title = typeof session.title === 'string' ? session.title : '';
  const subject = typeof session.subject === 'string' ? session.subject : null;
  const tutorName =
    typeof session.tutor_name === 'string' ? session.tutor_name : null;
  const studentName =
    typeof session.student_name === 'string' ? session.student_name : null;
  const scheduledAt =
    typeof session.scheduled_at === 'string' || session.scheduled_at instanceof Date
      ? session.scheduled_at
      : null;
  const status = typeof session.status === 'string' ? session.status : null;
  const notes = typeof session.notes === 'string' ? session.notes : null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subject ? <Text style={styles.meta}>Subject: {subject}</Text> : null}
      {tutorName ? <Text style={styles.meta}>Tutor: {tutorName}</Text> : null}
      {studentName ? <Text style={styles.meta}>Student: {studentName}</Text> : null}
      {scheduledAt ? (
        <Text style={styles.meta}>
          Scheduled: {new Date(scheduledAt).toLocaleString()}
        </Text>
      ) : null}
      {status ? <Text style={styles.meta}>Status: {status}</Text> : null}
      {notes ? (
        <View style={styles.notesBox}>
          <Text style={styles.notesLabel}>Notes</Text>
          <Text style={styles.notesText}>{notes}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    padding: 20,
    gap: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  meta: {
    fontSize: 15,
    marginBottom: 4,
  },
  notesBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f2f2f2',
    gap: 4,
  },
  notesLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 15,
  },
  errorText: {
    fontSize: 15,
    color: '#b00020',
    textAlign: 'center',
  },
});