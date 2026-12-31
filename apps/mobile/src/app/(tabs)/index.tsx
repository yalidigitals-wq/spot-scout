import { View, Text, FlatList, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useColorScheme } from 'react-native';

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

interface Spot {
  id: string;
  name: string;
  category: string;
  city: string;
  crowdLevel: number; // 1-5
}

const SPOTS: Spot[] = [
  { id: 's1', name: 'Taj Mahal', category: 'Monument', city: 'Agra', crowdLevel: 4 },
  { id: 's2', name: 'Gateway of India', category: 'Landmark', city: 'Mumbai', crowdLevel: 3 },
  { id: 's3', name: 'Lalbagh Botanical Garden', category: 'Park', city: 'Bengaluru', crowdLevel: 2 },
  { id: 's4', name: 'India Gate', category: 'Monument', city: 'Delhi', crowdLevel: 4 },
  { id: 's5', name: 'Marina Beach', category: 'Beach', city: 'Chennai', crowdLevel: 5 },
  { id: 's6', name: 'Charminar', category: 'Monument', city: 'Hyderabad', crowdLevel: 3 },
  { id: 's7', name: 'Lotus Temple', category: 'Temple', city: 'Delhi', crowdLevel: 2 },
  { id: 's8', name: 'Hawa Mahal', category: 'Monument', city: 'Jaipur', crowdLevel: 3 },
];

function CrowdDot({ level }: { level: number }) {
  const colors = ['#4ade80', '#a3e635', '#facc15', '#fb923c', '#ef4444'];
  return (
    <View style={[styles.dot, { backgroundColor: colors[Math.min(level - 1, 4)] }]} />
  );
}

export default function MapHomeScreen() {
  const colorScheme = useColorScheme();

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Spot Scout</Text>
        <Text style={styles.headerSub}>Live crowd levels across India</Text>
      </View>

      {/* Interactive map canvas (mock) */}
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

      <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Popular spots near you</Text>
        <FlatList
          data={SPOTS}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => {}}>
              <View style={styles.cardBody}>
                <View style={styles.cardLeft}>
                  <Text style={styles.cardName}>{item.name}</Text>
                  <Text style={styles.cardMeta}>{item.category} • {item.city}</Text>
                </View>
                <View style={styles.cardRight}>
                  <CrowdDot level={item.crowdLevel} />
                  <Text style={styles.cardLevel}>Level {item.crowdLevel}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </ScrollView>
    </View>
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
});
