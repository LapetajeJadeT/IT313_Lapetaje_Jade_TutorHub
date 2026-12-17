import React, { useEffect, useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../components/AuthContext';
import { useBookings } from '../components/BookingsContext';
import { supabase } from '../supabase';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { bookings } = useBookings();
  const [photo, setPhoto] = useState<string | null>(user?.user_metadata?.avatar_url ?? null);
  const [camBlocked, setCamBlocked] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    ImagePicker.getCameraPermissionsAsync()
      .then((p) => setCamBlocked(p.status === 'denied' && !p.canAskAgain))
      .catch(() => {});
  }, []);

  const savePhoto = async (uri: string) => {
    setPhoto(uri);
    if (!user) return;
    try {
      const buffer = await (await fetch(uri)).arrayBuffer();
      const path = `${user.id}.jpg`;
      const { error } = await supabase.storage.from('avatars').upload(path, buffer, {
        contentType: 'image/jpeg',
        upsert: true,
      });
      if (error) throw error;
      const url = `${supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl}?t=${Date.now()}`;
      await supabase.auth.updateUser({ data: { avatar_url: url } });
      setPhoto(url);
      setNote(null);
    } catch {
      setNote('Photo is shown here but could not be uploaded.');
    }
  };

  const choosePhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled) await savePhoto(res.assets[0].uri);
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setCamBlocked(true);
      return;
    }
    setCamBlocked(false);
    const res = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!res.canceled) await savePhoto(res.assets[0].uri);
  };

  const checkedIn = bookings.filter((b) => b.checked_in).length;

  return (
    <View style={styles.screen}>
      <View style={styles.avatar}>
        {photo ? <Image source={{ uri: photo }} style={styles.avatarImg} /> : <Text style={styles.noPhoto}>No photo</Text>}
      </View>

      <Text style={styles.email}>{user?.email}</Text>
      <Text style={styles.stats}>
        {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'} · {checkedIn} checked in
      </Text>

      <View style={styles.row}>
        <Pressable style={[styles.btn, styles.navy]} onPress={choosePhoto}>
          <Text style={styles.navyText}>Choose photo</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.outline]} onPress={takePhoto}>
          <Text style={styles.outlineText}>Take photo</Text>
        </Pressable>
      </View>

      {!!note && <Text style={styles.note}>{note}</Text>}

      {camBlocked && (
        <View style={styles.panel}>
          <Text style={styles.panelK}>Camera permission</Text>
          <Text style={styles.panelV}>Blocked.</Text>
          <Pressable onPress={() => Linking.openSettings()}>
            <Text style={styles.settings}>Open Settings to allow it.</Text>
          </Pressable>
        </View>
      )}

      <Pressable onPress={signOut}>
        <Text style={styles.logout}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F4FA', alignItems: 'center', padding: 20 },
  avatar: {
    width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: '#F5A623',
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 12,
  },
  avatarImg: { width: '100%', height: '100%' },
  noPhoto: { color: '#6B7280', fontSize: 12 },
  email: { fontWeight: '800', fontSize: 15, color: '#1E1B4B', marginTop: 14 },
  stats: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  row: { flexDirection: 'row', gap: 10, marginTop: 20, width: '100%', maxWidth: 420 },
  btn: { flex: 1, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  navy: { backgroundColor: '#1E1B4B' },
  navyText: { color: '#fff', fontWeight: '700' },
  outline: { borderWidth: 1.5, borderColor: '#1E1B4B' },
  outlineText: { color: '#1E1B4B', fontWeight: '700' },
  note: { fontSize: 12, color: '#92400E', marginTop: 10 },
  panel: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 10, padding: 12, marginTop: 14 },
  panelK: { fontSize: 11, color: '#6B7280' },
  panelV: { fontSize: 14, fontWeight: '700', color: '#111827' },
  settings: { fontSize: 12, color: '#1E1B4B', textDecorationLine: 'underline', marginTop: 2 },
  logout: { color: '#DC2626', fontWeight: '700', marginTop: 24 },
});