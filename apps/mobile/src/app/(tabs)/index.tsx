import { View, Text, FlatList, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useToken } from '../../context/AuthContext';
import { api } from '../../services/api';
import { CrowdDot } from '../../components/CrowdDot';

interface Spot {
  id: string;
  name: string;
  category: string;
  city: string;
  state?: string;
  crowdLevel?: number;
  current_crowd_level?: number;
  current_crowd_confidence?: number;
  current_crowd_freshness_minutes?: number;
}

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

const SPOTS: Spot[] = [
  { id: 's1', name: 'Taj Mahal', category: 'Monument', city: 'Agra', crowdLevel: 4 },
  { id: 's2', name: 'Gateway of India', category: 'Landmark', city: 'Mumbai', crowdLevel: 3 },
  { id: 's3', name: 'Lalbagh Botanical Garden', category: 'Park', city: 'Bengaluru', crowdLevel: 2 },
  { id: 's4', name: 'India Gate', category: 'Monument', city: 'Delhi', crowdLevel: 4 },
  { id: 's5', name: 'Marina Beach', category: 'Beach', city: 'Chennai', crowdLevel: 5 },
];

export default function MapHomeScreen() {
  const [spots, setSpots] = useState<Spot[]>(SPOTS);
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { userToken } = useToken();

  useEffect(() => {
    if (userToken) {
      api.listSpots().then(
        (data: any) => setSpots(data?.spots || data || SPOTS),
        (err: any) => {
          console.warn('Failed to fetch spots:', err);
          // Keep mock data as fallback if API fails
        }
      );
    }
  }, [userToken]);

  const refresh = async () => {
    setIsRefreshing(true);
    if (userToken) {
      try {
        const data: any = await api.listSpots();
        setSpots(data?.spots || data || SPOTS);
      } catch (e) {
        console.warn('Refresh failed:', e);
      }
    }
    setIsRefreshing(false);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refresh} />
      }>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Spot Scout</Text>
        <Text style={styles.headerSub}>Live crowd levels across India</Text>
      </View>

      <View style={styles.mapWrapper}>
        <View style={styles.mapCanvas}>
          <View style={styles.mapGrid}>
            {Array.from({ length: 12 }).map((_, i) => (
              <View key={i} style={styles.gridCell} />
            ))}
          </View>
          <View style={styles.mapPin}>
            <TouchableOpacity
              style={[styles.pin, { backgroundColor: COLORS.sky }]}
              onPressIn={() => {}}
            >
              <View style={styles.pinDot} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Popular spots near you</Text>
        {spots.map((item) => (
          <TouchableOpacity key={item.id} style={styles.card} onPress={() => router.push(`/spot-detail?spotId=${item.id}`)}>
            <View style={styles.cardBody}>
              <View style={styles.cardLeft}>
                <Text style={styles.cardName}>{item.name}</Text>
                <Text style={styles.cardMeta}>{item.category} • {item.city}</Text>
              </View>
              <View style={styles.cardRight}>
                {item.current_crowd_level != null ? (
                  <>
                    <CrowdDot level={item.current_crowd_level} />
                    <Text style={styles.cardLevel}>
                      Level {item.current_crowd_level}
                    </Text>
                    {item.current_crowd_freshness_minutes != null ? (
                      <Text style={styles.cardFreshness}>
                        Fresh {item.current_crowd_freshness_minutes} min ago
                      </Text>
                    ) : null}
                  </>
                ) : (
                  <>
                    <CrowdDot level={item.crowdLevel!} />
                    <Text style={styles.cardLevel}>Level {item.crowdLevel}</Text>
                  </>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.indigo,
  },
  headerSub: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 4,
  },
  mapWrapper: {
    marginHorizontal: 12,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    marginBottom: 12,
  },
  mapCanvas: {
    height: 200,
    backgroundColor: '#e0eaf5',
    position: 'relative',
  },
  mapGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 4,
    gap: 4,
  },
  gridCell: {
    width: 30,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 4,
  },
  mapPin: {
    position: 'absolute',
    top: 80,
    left: 110,
  },
  pin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.indigo,
  },
  pinDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.indigo,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 90,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.indigo,
    marginTop: 12,
    marginBottom: 10,
  },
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
  cardLeft: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.indigo,
  },
  cardMeta: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
  },
  cardRight: {
    alignItems: 'center',
  },
  cardLevel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.indigo,
    marginTop: 4,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  cardFreshness: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 2,
  },
});
