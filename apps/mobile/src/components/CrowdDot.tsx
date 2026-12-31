import { View, StyleSheet } from 'react-native';

const COLORS = {
  indigo: '#2F2D51',
  sky: '#93D8F8',
  background: '#F2F7FF',
  card: '#FFFFFF',
  muted: '#6b6b8a',
};

interface CrowdDotProps {
  level: number;
  size?: number;
}

export function CrowdDot({ level, size = 10 }: CrowdDotProps) {
  const colors = ['#4ade80', '#a3e635', '#facc15', '#fb923c', '#ef4444'];
  return (
    <View style={[styles.dot, { backgroundColor: colors[Math.min(level - 1, 4)] }, { width: size, height: size }]} />
  );
}

const styles = StyleSheet.create({
  dot: {
    borderRadius: 5,
  },
});
