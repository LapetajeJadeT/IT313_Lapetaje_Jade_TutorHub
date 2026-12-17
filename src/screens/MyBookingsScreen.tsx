import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useBookings } from '../components/BookingsContext';
import { getSessions } from '../services/sessionsApi';
import { TutorSession } from '../types/tutoring';
import { formatTimeRange } from '../utils/schedule';

export default function MyBookingsScreen() {
  const { bookings } = useBookings();
  const [sessions, setSessions] = useState<TutorSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSessions().then(setSessions).finally(() => setLoading(false));
  }, []);

  console.log('bookings in screen:', JSON.stringify(bookings));

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} color="#1E1B4B" />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={bookings}
        keyExtractor={(b: any, i) => String(b.id ?? i)}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <Text style={styles.empty}>No bookings yet. Book a session from the Sessions tab.</Text>
        }
        renderItem={({ item }: { item: any }) => {
          const s = sessions.find((x) => Number(x.id) === Number(item.session_id));
          return (
            <View style={styles.card}>
              <Text style={styles.title}>{s ? s.subject : `Session ${item.session_id}`}</Text>
              {s && <Text style={styles.sub}>{formatTimeRange(s)}</Text>}
              {!!item.topic && <Text style={styles.topic}>{item.topic}</Text>}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F4FA' },
  empty: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10 },
  title: { fontSize: 16, fontWeight: '800', color: '#1E1B4B' },
  sub: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  topic: { fontSize: 13, color: '#374151', marginTop: 6 },
});