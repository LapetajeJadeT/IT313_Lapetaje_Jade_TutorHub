import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Booking, getMyBookings } from '@/services/sessionsApi';

export function MyBookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      getMyBookings()
        .then((data) => {
          if (active) {
            setBookings(data);
            setError(null);
          }
        })
        .catch((e: Error) => active && setError(e.message))
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }, [])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#1E1B4B" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.empty}>No bookings yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {(item.session as any)?.title ?? `Session ${item.session_id}`}
            </Text>
            {item.student_name ? (
              <Text style={styles.meta}>Student: {item.student_name}</Text>
            ) : null}
            {item.notes ? <Text style={styles.meta}>Notes: {item.notes}</Text> : null}
            <Text style={styles.date}>
              Booked {new Date(item.created_at).toLocaleString()}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F1F1' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 6 },
  meta: { fontSize: 14, color: '#475569', marginBottom: 2 },
  date: { fontSize: 12, color: '#94A3B8', marginTop: 6 },
  empty: { fontSize: 16, color: '#64748B' },
  error: { fontSize: 14, color: '#B91C1C', textAlign: 'center' },
});