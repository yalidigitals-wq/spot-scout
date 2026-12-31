import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Alert } from 'react-native';
import { useToken } from '../../context/AuthContext';
import { api } from '../../services/api';

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

export default function ProfileScreen() {
  const { userToken, logout } = useToken();

  const handleLogout = async () => {
    if (!userToken) return;
    Alert.alert('Sign out', 'Do you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        onPress: async () => {
          try {
            await api.clearTokens();
          } catch (e) {
            console.warn(e);
          }
          await logout();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>?</Text>
      </View>
      <Text style={styles.title}>Guest</Text>
      <Text style={styles.subtitle}>
        {userToken ? 'Signed in (beta)' : 'Not signed in'}
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Status</Text>
        <Text style={styles.cardValue}>{userToken ? 'Signed in' : 'Signed out'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Signed in beta</Text>
        <Text style={styles.rowHint}>Votes, saved spots and reports sync to your account.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Data usage</Text>
        <Text style={styles.rowHint}>Anonymous crowd data only. No precise location stored.</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} disabled={!userToken}>
        <Text style={styles.logoutText}>Sign out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingTop: 64, alignItems: 'center' },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.sky,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 32, color: COLORS.indigo, fontWeight: 'bold' },
  title: { fontSize: 22, fontWeight: 'bold', color: COLORS.indigo },
  subtitle: { fontSize: 14, color: COLORS.muted, marginTop: 4 },
  card: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  cardLabel: { fontSize: 14, color: COLORS.muted },
  cardValue: { fontSize: 20, fontWeight: 'bold', color: COLORS.indigo, marginTop: 4 },
  rowHint: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  logoutButton: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  logoutText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
