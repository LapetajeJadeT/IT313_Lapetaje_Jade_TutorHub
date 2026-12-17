import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import FormField from '../components/FormField';
import { useAuth } from '../components/AuthContext';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

export default function SignUpScreen({ navigation }: Props) {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirm?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const onCreate = async () => {
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Enter a valid email address.';
    if (password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (confirm !== password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    const err = await signUp(email, password);
    setBusy(false);
    if (err) setErrors({ form: err });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.sub}>Join TutorHub to book peer tutoring sessions.</Text>

        <FormField label="Email" placeholder="you@ustp.edu.ph" autoCapitalize="none" keyboardType="email-address"
          value={email} onChangeText={setEmail} error={errors.email} />
        <FormField label="Password" placeholder="At least 6 characters" secureTextEntry
          value={password} onChangeText={setPassword} error={errors.password} />
        <FormField label="Confirm password" placeholder="Repeat password" secureTextEntry
          value={confirm} onChangeText={setConfirm} error={errors.confirm} />

        {!!errors.form && <Text style={styles.form}>{errors.form}</Text>}

        <Pressable style={[styles.button, busy && { opacity: 0.7 }]} onPress={onCreate} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create account</Text>}
        </Pressable>

        <Pressable onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>Already have an account? Log in</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F4FA', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: '#1E1B4B' },
  sub: { fontSize: 13, color: '#6B7280', marginBottom: 24, marginTop: 4 },
  form: { color: '#B45309', fontSize: 12, marginBottom: 10 },
  button: { backgroundColor: '#1E1B4B', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  link: { textAlign: 'center', color: '#1E1B4B', fontWeight: '700', fontSize: 13, marginTop: 20 },
});