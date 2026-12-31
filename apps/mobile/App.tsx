import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Spot Scout</Text>
      <Text style={styles.subtitle}>Beta v0.1 — India only</Text>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2F2D51',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b6b8a',
  },
});
