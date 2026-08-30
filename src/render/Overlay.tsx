import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useHudStore } from '../game/store';

type Props = { onRestart: () => void };

/** Centred win/loss overlay with the final score and a restart button. */
export function Overlay({ onRestart }: Props) {
  const status = useHudStore((s) => s.status);
  const score = useHudStore((s) => s.score);

  if (status === 'playing') return null;

  return (
    <View style={styles.backdrop} pointerEvents="box-none">
      <View style={styles.card}>
        <Text style={styles.title}>{status === 'won' ? 'Victory!' : 'The line is broken'}</Text>
        <Text style={styles.score}>Score {score}</Text>
        <Pressable style={styles.button} onPress={onRestart}>
          <Text style={styles.buttonText}>Restart</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10,10,14,0.6)',
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#1c1c24',
    borderRadius: 16,
    paddingHorizontal: 32,
    paddingVertical: 24,
    gap: 12,
  },
  title: { color: '#ffffff', fontSize: 24, fontWeight: '700' },
  score: { color: '#c9c9d8', fontSize: 18 },
  button: {
    marginTop: 8,
    backgroundColor: '#f28c28',
    borderRadius: 10,
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  buttonText: { color: '#1a1206', fontSize: 16, fontWeight: '700' },
});
