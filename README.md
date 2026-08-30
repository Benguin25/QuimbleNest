# Dragonline — Run 1

Grid-based snake-RPG. See `spec.md` (authoritative) and `plan.md`.

## Develop

```sh
npm install
npm test          # pure sim tests, plain Node
npm run typecheck # TS strict, no emit
npx expo start    # then scan the QR with the phone
```

## Run on a physical iPhone

The project is pinned to **Expo SDK 54** so it runs in Expo Go (which bundles
the Skia and reanimated native modules): `npx expo start`, scan the QR code
with the phone's camera, and it opens in Expo Go.

Alternatively, an EAS **development build** (the eventual ship path):

```sh
npm install -g eas-cli
eas login
eas build --profile development --platform ios
```

Install the build on the phone, then `npx expo start` and open the app —
it connects to Metro. Bundle id is `com.benprobert.dragonline`.

## Architecture (the short version)

- `src/sim/` — pure deterministic tick sim. No React/RN/Skia imports, no
  wall-clock, no `Math.random`; all randomness flows through the seeded
  mulberry32 state carried in `GameState`. Tested under plain Node in
  `src/sim/__tests__/`.
- `src/data/` — party class / enemy type / level wave tables. Adding
  content means adding rows here, not editing sim phases.
- `src/game/` — the bridge: reanimated frame-callback clock (time
  accumulator, ≤4 sim steps per frame), swipe input, snapshot builder,
  and the zustand HUD store (React re-renders only on `status`, `score`,
  `wave.index`, `party.length`).
- `src/render/` — one Skia `<Canvas>`; the whole board is redrawn each
  display frame into an `SkPicture` inside a worklet, interpolating every
  entity between `prevCell` and `cell` from its own id-keyed record.
