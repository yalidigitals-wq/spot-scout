import { View, Text, StyleSheet, ScrollView } from 'react-native';

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>?</Text>
      </View>
      <Text style={styles.title}>Guest</Text>
      <Text style={styles.subtitle}>Sign in to sync your votes</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Votes cast</Text>
        <Text style={styles.cardValue}>0</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Reports submitted</Text>
        <Text style={styles.cardValue}>0</Text>
      </View>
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
});
