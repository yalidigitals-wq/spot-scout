import { View, Text, StyleSheet, ScrollView } from 'react-native';

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

export default function SavedScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Saved spots</Text>
      <Text style={styles.subtitle}>Your saves appear here</Text>

      <View style={styles.emptyCard}>
        <Text style={styles.emptyTitle}>No spots saved yet</Text>
        <Text style={styles.emptyText}>
          Browse the map and tap a spot to save it for later.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingTop: 64 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.indigo },
  subtitle: { fontSize: 14, color: COLORS.muted, marginTop: 4 },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    marginTop: 24,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.indigo },
  emptyText: { fontSize: 14, color: COLORS.muted, textAlign: 'center', marginTop: 8 },
});
