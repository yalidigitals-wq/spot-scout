import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { api } from '../services/api';
import { useToken } from '../context/AuthContext';

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useToken();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone) {
      Alert.alert('Error', 'Phone number required');
      return;
    }
    setLoading(true);
    try {
      const data = await api.login({ phone, password });
      await login(data.accessToken, data.refreshToken);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Login failed', e?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Sign in to Spot Scout</Text>
      <Text style={styles.subtitle}>Enter your phone number to continue</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Phone</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 9876543210"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Password (optional in beta)</Text>
        <TextInput
          style={styles.input}
          placeholder="Leave blank to receive OTP"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Sign in'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/register')}>
        <Text style={styles.link}>New here? Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: 20, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.indigo, marginBottom: 8 },
  subtitle: { fontSize: 14, color: COLORS.muted, marginBottom: 24 },
  card: { backgroundColor: COLORS.card, borderRadius: 12, padding: 16, marginBottom: 16 },
  label: { fontSize: 14, color: COLORS.indigo, fontWeight: 'bold', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#d8e4f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: COLORS.sky,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: COLORS.indigo, fontWeight: 'bold', fontSize: 16 },
  link: { textAlign: 'center', color: COLORS.indigo, marginTop: 16, fontWeight: '600' },
});
