import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useToken } from '../../context/AuthContext';
import { api } from '../../services/api';
import { CrowdDot } from '../../components/CrowdDot';

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

interface SavedSpot {
  id: string;
  name: string;
  category: string;
  city: string;
  current_crowd_level?: number;
}

export default function SavedScreen() {
  const router = useRouter();
  const { userToken } = useToken();
  const [saved, setSaved] = useState<SavedSpot[]>([]);

  useEffect(() => {
    if (userToken) {
      api.listSaved().then(
        (data: any) => setSaved(data?.saved || []),
        (err: any) => {
          console.warn('Failed to fetch saved:', err);
        }
      );
    }
  }, [userToken]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Saved spots</Text>
      <Text style={styles.subtitle}>Your saved spots appear here</Text>

      {saved.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No spots saved yet</Text>
          <Text style={styles.emptyText}>
            Browse the map and tap a spot to save it for later.
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push('/(tabs)/index')}>
            <Text style={styles.buttonText}>Go to Map</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card}>
              <View style={styles.cardBody}>
                <View style={styles.cardLeft}>
                  <Text style={styles.cardName}>{item.name}</Text>
                  <Text style={styles.cardMeta}>{item.category} • {item.city}</Text>
                </View>
                <View style={styles.cardRight}>
                  {item.current_crowd_level != null ? (
                    <>
                      <CrowdDot level={item.current_crowd_level} />
                      <Text style={styles.cardLevel}>Level {item.current_crowd_level}</Text>
                    </>
                  ) : null}
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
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
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e8eef7',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLeft: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: 'bold', color: COLORS.indigo },
  cardMeta: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  cardRight: { alignItems: 'center' },
  cardLevel: { fontSize: 12, fontWeight: 'bold', color: COLORS.indigo, marginTop: 4 },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    marginTop: 24,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.indigo },
  emptyText: { fontSize: 14, color: COLORS.muted, textAlign: 'center', marginTop: 8 },
  button: {
    backgroundColor: COLORS.sky,
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    alignItems: 'center',
  },
  buttonText: { color: COLORS.indigo, fontWeight: 'bold' },
});
