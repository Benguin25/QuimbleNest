# Dragonline — Plan

Working title. Bundle id `com.benprobert.dragonline`.

A grid-based snake-RPG: you steer a line of dragons through an arena. Each dragon
auto-attacks in the direction it is facing. Picking up eggs makes the line longer,
which means more firepower and a harder turning radius. Enemies that touch a dragon
kill it. When the line is empty, the run is over.

Same loop as NimbleQuest. None of its assets, names, characters, or art.

## Stack

- Expo (SDK 51+), TypeScript strict
- Expo Router
- `@shopify/react-native-skia` for all rendering
- `react-native-reanimated` for the frame clock and interpolation
- `zustand` + AsyncStorage for meta state (not for the sim)
- `expo-haptics`, `expo-av`
- Tested on a physical iPhone via an EAS **development build** (not Expo Go — Skia is a native module)

## Non-negotiable architecture rules

These are the things that get expensive to change later, so they are decided now.

1. **The sim is a pure, deterministic, tick-based state machine.** `step(state, input) -> state`.
   No rendering imports, no React, no `Math.random`, no `Date.now`. It runs in plain
   Node and is tested there.
2. **Seeded RNG only.** One `mulberry32` instance carried inside game state. Same seed
   plus same inputs always produces the same run. This is what makes bugs reproducible.
3. **Everything is grid cells.** There is no continuous physics. Collision is cell
   occupancy. Movement is one cell per tick. Smoothness comes from rendering, not from the sim.
4. **Animation is keyed by stable entity id, never by array index.** Array positions shift
   when the party grows or a unit dies. Anything keyed by index will visually tear the
   moment the line changes length.
5. **The game loop does not live in React state.** No `setInterval` calling `setState` at
   60fps. The clock advances in a reanimated frame callback or Skia's own render loop,
   and React only re-renders when `status`, `score`, or `party.length` changes.
6. **Rendering interpolates between `prevCell` and `cell`.** Every moving entity stores both.

## Runs

### Run 1 — Sim + one playable level
The whole core loop, playable end to end on the phone, with placeholder shapes.

- Deterministic tick sim with full test coverage
- Grid, walls, party movement and follow behaviour
- Swipe input with a one-tick buffer
- Two party classes, two enemy types
- Projectiles, attacks, cooldowns
- Egg pickups that grow the line
- Death: enemy contact removes the unit, head death promotes the next unit
- One hand-authored level with a five-wave script, a win state and a loss state
- Skia renderer with interpolation, HUD, restart
- No art, no audio, no meta, no monetization

**Exit condition:** it is fun to play on the phone as coloured rectangles.

### Run 2 — Content and curve
Class variety with genuinely different attack shapes, more enemy behaviours, elites,
a level list, difficulty curve, persistent best score, run summary screen.

### Run 3 — Art and juice
Sprites, hit flashes, screen shake, particles, haptics, audio, menus, the actual
dragon identity. This is the run that decides whether it works on TikTok.

### Run 4 — Ship
EAS Build and Submit, App Store Connect setup, privacy labels, screenshots,
RevenueCat if monetizing.

## Open decisions

- Final name. Dragonline is a placeholder.
- What the visual hook is. "Line of dragons" is a good start but Run 3 needs a
  specific, loud, one-glance identity, and that is the single biggest lever on downloads.
- Whether difficulty scales tick rate or enemy pressure. Spec currently says enemy pressure.
