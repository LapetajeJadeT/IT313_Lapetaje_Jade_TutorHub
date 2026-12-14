// src/screens/SessionDetailsScreen.tsx
import React from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionDetails'>;

export function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessions, loading } = useSessions();
  const session = sessions.find((item) => item.id === route.params.sessionId);

  if (loading && !session) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text>Loading session...</Text>
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text>Session not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.meta}>
        {session.category} · {session.seats} seats
      </Text>
      <Text style={styles.bodyText}>{session.description}</Text>
      <Text style={styles.meta}>Tutor: {session.tutor}</Text>
      <Text style={styles.meta}>
        When: {session.day}, {session.start_time} – {session.end_time}
      </Text>
      <Text style={styles.meta}>Where: {session.room}</Text>

      <Pressable
        style={styles.primaryButton}
        onPress={() =>
          navigation.navigate('BookSession', { sessionId: session.id })
        }
      >
        <Text style={styles.primaryButtonText}>Book Session</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 10 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#0F172A' },
  meta: { fontSize: 14, color: '#475569' },
  bodyText: { fontSize: 15, color: '#1E293B', lineHeight: 22 },
  primaryButton: {
    backgroundColor: '#1E1B4B',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});