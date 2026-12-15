import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/types/navigation';

type DetailsRouteProp = RouteProp<RootStackParamList, 'SessionDetails'>;

export function SessionDetailsScreen() {
  const route = useRoute<DetailsRouteProp>();
  const { sessionId } = route.params;

 const hookResult = useSessions() as {
    sessions?: Array<{
      id: string;
      subject: string;
      tutor?: string;
      category?: string;
      day?: string;
      start_time?: string;
      end_time?: string;
      room?: string;
      seats?: number;
      color?: string;
      description?: string;
    }>;
    loading?: boolean;
    error?: unknown;
  };

  const sessions = hookResult.sessions ?? [];
  const loading = Boolean(hookResult.loading);
  const error = hookResult.error;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1E1B4B" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          {error instanceof Error ? error.message : 'Could not load session.'}
        </Text>
      </View>
    );
  }

  const normalizedSessionId = String(sessionId ?? '').trim().toLowerCase();
const session = sessions.find(
  (item) => String(item.id ?? '').trim().toLowerCase() === normalizedSessionId
);

  if (!session) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Session not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={[styles.banner, { backgroundColor: session.color ?? '#1E1B4B' }]}>
        <Text style={styles.bannerLetter}>{session.subject.charAt(0)}</Text>
      </View>

      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.subtitle}>
        {session.category ?? 'Tutoring'}
        {typeof session.seats === 'number' ? ` · ${session.seats} seats` : ''}
      </Text>
      {session.description ? (
        <Text style={styles.description}>{session.description}</Text>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.label}>Tutor</Text>
        <Text style={styles.value}>{session.tutor}</Text>

        {session.day || session.start_time || session.end_time ? (
          <>
            <Text style={styles.label}>When</Text>
            <Text style={styles.value}>
              {[session.day, [session.start_time, session.end_time].filter(Boolean).join(' – ')]
                .filter(Boolean)
                .join(', ')}
            </Text>
          </>
        ) : null}

        {session.room ? (
          <>
            <Text style={styles.label}>Where</Text>
            <Text style={styles.value}>{session.room}</Text>
          </>
        ) : null}
      </View>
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
    padding: 20,
    gap: 10,
    backgroundColor: '#F8FAFC',
  },
  banner: {
    height: 96,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  bannerLetter: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  description: {
    fontSize: 15,
    color: '#1E293B',
    lineHeight: 22,
  },
  card: {
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 6,
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  errorText: {
    fontSize: 15,
    color: '#B00020',
    textAlign: 'center',
  },
});