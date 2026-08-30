import { StyleSheet, Text, View } from 'react-native';

import { useHudStore } from '../game/store';

/** Wave, party count, score. Subscribes only to the four HUD fields. */
export function Hud() {
  const waveIndex = useHudStore((s) => s.waveIndex);
  const partyLength = useHudStore((s) => s.partyLength);
  const score = useHudStore((s) => s.score);

  return (
    <View style={styles.row}>
      <Text style={styles.item}>Wave {waveIndex + 1}</Text>
      <Text style={styles.item}>Party {partyLength}</Text>
      <Text style={styles.item}>Score {score}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  item: { color: '#e8e8f0', fontSize: 16, fontVariant: ['tabular-nums'] },
});
