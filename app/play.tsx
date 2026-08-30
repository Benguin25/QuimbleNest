import { GestureDetector } from 'react-native-gesture-handler';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DEV_DPAD } from '../src/game/config';
import { useGameLoop } from '../src/game/useGameLoop';
import { useSwipeInput } from '../src/game/useSwipeInput';
import { Board } from '../src/render/Board';
import { DevDPad } from '../src/render/DevDPad';
import { Hud } from '../src/render/Hud';
import { Overlay } from '../src/render/Overlay';
import { GRID_W } from '../src/sim/constants';

export default function Play() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cellSize = Math.floor(width / GRID_W);

  const { snapshot, alpha, submitDir, restart } = useGameLoop('level1');
  const swipe = useSwipeInput(submitDir);

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Hud />
      <GestureDetector gesture={swipe}>
        <View style={styles.boardArea}>
          <Board snapshot={snapshot} alpha={alpha} cellSize={cellSize} />
        </View>
      </GestureDetector>
      <View style={styles.footer}>
        <Pressable style={styles.restart} onPress={restart} hitSlop={8}>
          <Text style={styles.restartText}>Restart</Text>
        </Pressable>
      </View>
      {DEV_DPAD ? <DevDPad onDir={submitDir} /> : null}
      <Overlay onRestart={restart} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0e0e12' },
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { alignItems: 'center', paddingVertical: 10 },
  restart: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3a3a44',
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  restartText: { color: '#c9c9d8', fontSize: 15 },
});
