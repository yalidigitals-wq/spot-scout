import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity } from 'react-native';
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

export default function SettingsScreen() {
  const { userToken, logout } = useToken();

  const handleLogout = async () => {
    Alert.alert('Sign out', 'Do you want to sign out of Spot Scout?', [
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
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Privacy & notifications</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Location access</Text>
          <Switch value={true} disabled />
        </View>
        <Text style={styles.rowHint}>Used only to find spots near you</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Crowd alerts</Text>
          <Switch value={false} />
        </View>
        <Text style={styles.rowHint}>Notify when a spot gets busy</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.rowLabel}>Data usage</Text>
        <Text style={styles.rowHint}>Anonymous crowd data only. No precise location stored.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.rowLabel}>Signed in</Text>
        <Text style={styles.rowHint}>{userToken ? 'Yes (beta)' : 'No'}</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} disabled={!userToken}>
        <Text style={styles.logoutText}>Sign out</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Spot Scout Beta v0.1</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingTop: 64 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.indigo },
  subtitle: { fontSize: 14, color: COLORS.muted, marginTop: 4 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: 16, color: COLORS.indigo },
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
  footer: { marginTop: 32, alignItems: 'center' },
  footerText: { fontSize: 12, color: COLORS.muted },
});
