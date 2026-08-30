import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Dir } from '../sim/types';

type Props = { onDir: (dir: Dir) => void };

function Key({ label, dir, onDir }: { label: string; dir: Dir; onDir: (d: Dir) => void }) {
  return (
    <Pressable style={styles.key} onPress={() => onDir(dir)} hitSlop={6}>
      <Text style={styles.keyText}>{label}</Text>
    </Pressable>
  );
}

/** Simulator-friendly controls, shown only behind the dev flag. */
export function DevDPad({ onDir }: Props) {
  return (
    <View style={styles.pad}>
      <View style={styles.row}>
        <Key label="▲" dir="up" onDir={onDir} />
      </View>
      <View style={styles.row}>
        <Key label="◀" dir="left" onDir={onDir} />
        <View style={styles.gap} />
        <Key label="▶" dir="right" onDir={onDir} />
      </View>
      <View style={styles.row}>
        <Key label="▼" dir="down" onDir={onDir} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { position: 'absolute', right: 12, bottom: 24, opacity: 0.75 },
  row: { flexDirection: 'row', justifyContent: 'center' },
  gap: { width: 44 },
  key: {
    width: 44,
    height: 44,
    margin: 2,
    borderRadius: 8,
    backgroundColor: '#2b2b34',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: { color: '#cfcfe0', fontSize: 18 },
});
