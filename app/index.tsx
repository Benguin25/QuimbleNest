import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function Menu() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Dragonline</Text>
      <Text style={styles.subtitle}>Steer the line. Eat the eggs. Hold the arena.</Text>
      <Pressable style={styles.button} onPress={() => router.push('/play')}>
        <Text style={styles.buttonText}>Start</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0e0e12',
    gap: 12,
  },
  title: { color: '#ffffff', fontSize: 40, fontWeight: '800', letterSpacing: 1 },
  subtitle: { color: '#8f8fa3', fontSize: 14, marginBottom: 24 },
  button: {
    backgroundColor: '#f28c28',
    borderRadius: 12,
    paddingHorizontal: 48,
    paddingVertical: 14,
  },
  buttonText: { color: '#1a1206', fontSize: 18, fontWeight: '700' },
});
