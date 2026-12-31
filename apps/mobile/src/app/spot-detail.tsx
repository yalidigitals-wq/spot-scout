import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useToken } from '../context/AuthContext';
import { api } from '../services/api';
import { CrowdDot } from '../components/CrowdDot';

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

interface Vote {
  id: string;
  crowd_level: number;
  note?: string;
  created_at: string;
}

export default function SpotDetailScreen() {
  const { spotId } = useLocalSearchParams();
  const { userToken } = useToken();
  const [spot, setSpot] = useState<any>(null);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [voting, setVoting] = useState(false);

  const level = spot?.current_crowd_level ?? 3;

  useEffect(() => {
    if (!spotId) return;
    Promise.all([api.getSpot(String(spotId)), api.getVotes(String(spotId))]).then(
      ([s, v]: any) => {
        setSpot(s.spot || s);
        setVotes(v?.votes || v || []);
      },
      (err: any) => console.warn('Failed to load spot detail:', err)
    );
  }, [spotId]);

  const submitVote = async (crowdLevel: number) => {
    if (!userToken) {
      Alert.alert('Sign in required', 'Please sign in to vote');
      return;
    }
    setVoting(true);
    try {
      await api.submitVote({ spotId: String(spotId), crowdLevel });
      const data: any = await api.getSpot(String(spotId));
      setSpot(data.spot || data);
      const v: any = await api.getVotes(String(spotId));
      setVotes(v?.votes || v || []);
    } catch (e: any) {
      Alert.alert('Vote failed', e?.message || 'Try again');
    } finally {
      setVoting(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {spot ? (
        <>
          <View style={styles.headerRow}>
            <View style={styles.backArrow}>◀</View>
            <Text style={styles.title}>{spot.name}</Text>
          </View>
          <Text style={styles.subtitle}>{spot.city}, {spot.state}</Text>
          <Text style={styles.category}>{spot.category}</Text>

          <View style={styles.mapArea}>
            <View style={styles.mapDot} />
          </View>

          <View style={styles.crowdCard}>
            <Text style={styles.crowdLabel}>Current crowd level</Text>
            <View style={styles.crowdLevelContainer}>
              <CrowdDot level={level} />
              <Text style={styles.crowdValue}>Level {level}</Text>
            </View>
            {spot.current_crowd_freshness_minutes != null && (
              <Text style={styles.crowdHint}>Fresh {spot.current_crowd_freshness_minutes} min ago</Text>
            )}
          </View>

          <View style={styles.voteCard}>
            <Text style={styles.voteLabel}>How crowded is it right now?</Text>
            <View style={styles.voteButtons}>
              {[1, 2, 3, 4, 5].map((l) => (
                <TouchableOpacity
                  key={l}
                  style={[
                    styles.voteButton,
                    l === level ? { backgroundColor: COLORS.sky, borderWidth: 2 } : { borderWidth: 1 },
                  ]}
                  onPress={() => submitVote(l)}>
                  <Text style={[styles.voteText, l === level ? styles.voteActiveText : {}]}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.voteSubmit} onPress={() => submitVote(level)} disabled={voting}>
              <Text style={styles.voteSubmitText}>{voting ? 'Submitting...' : 'Submit vote'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.recentCard}>
            <Text style={styles.recentLabel}>Recent votes</Text>
            <FlatList
              data={votes.slice(0, 10)}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.recentItem}>
                  <CrowdDot level={item.crowd_level} />
                  <Text style={styles.recentText}>
                    Level {item.crowd_level} • {item.created_at?.slice(0, 16) || 'just now'}
                  </Text>
                </View>
              )}
            />
          </View>
        </>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Loading spot...</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingTop: 64 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  backArrow: { fontSize: 20, color: COLORS.indigo, marginRight: 8 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.indigo },
  subtitle: { fontSize: 14, color: COLORS.muted },
  category: { fontSize: 16, fontWeight: 'bold', color: COLORS.sky, marginTop: 4 },
  mapArea: { height: 150, backgroundColor: '#e0eaf5', borderRadius: 16, marginTop: 12 },
  mapDot: { width: 24, height: 24, backgroundColor: COLORS.sky, borderRadius: 12, alignSelf: 'center', marginTop: 60 },
  crowdCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#e8eef7',
  },
  crowdLabel: { fontSize: 16, fontWeight: 'bold', color: COLORS.indigo },
  crowdLevelContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  crowdValue: { fontSize: 22, fontWeight: 'bold', color: COLORS.indigo, marginLeft: 8 },
  crowdHint: { fontSize: 12, color: COLORS.muted, marginTop: 8 },
  voteCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#e8eef7',
  },
  voteLabel: { fontSize: 16, fontWeight: 'bold', color: COLORS.indigo },
  voteButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
    flexWrap: 'wrap',
  },
  voteButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderColor: COLORS.indigo,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  voteText: { color: COLORS.indigo, fontSize: 18, fontWeight: 'bold' },
  voteActiveText: { color: '#fff' },
  voteSubmit: {
    backgroundColor: COLORS.sky,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  voteSubmitText: { color: COLORS.indigo, fontWeight: 'bold', fontSize: 16 },
  recentCard: {
    marginTop: 20,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e8eef7',
  },
  recentLabel: { fontSize: 16, fontWeight: 'bold', color: COLORS.indigo, marginBottom: 10 },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f4f9',
  },
  recentText: { marginLeft: 8, fontSize: 14, color: COLORS.muted },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 16, color: COLORS.muted },
});
