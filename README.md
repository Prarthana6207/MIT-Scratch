# Visual Coding Scratch

A Scratch-style visual coding playground built with React Native, Expo, TypeScript and Redux Toolkit. Build scripts from blocks, give each sprite its own script, and press Play to run them all together. When two sprites collide, their movement swaps.

## Features

### Blocks

| Category | Blocks |
|----------|--------|
| Motion | `move [n] steps`, `turn ↻ [n] degrees`, `turn ↺ [n] degrees`, `go to x: [n] y: [n]` |
| Looks | `say [text]`, `say [text] for [n] seconds`, `think [text]`, `think [text] for [n] seconds` |
| Control | `repeat [n]` |

- Click a block in the palette to run it once on the selected sprite.
- Drag a block into the script area to add it to the sprite's script.
- Click a block in the script area to run the script from that block, or use 🗑️ to delete it.
- Values are editable directly in the block, including negative numbers (e.g. `move -10 steps`).
- Scripts run top to bottom in the order the blocks appear in the script area.

### Repeat

`repeat [n]` works in either position:

- **Above other blocks:** repeats the blocks below it.
  ```
  repeat 10
  move 10 steps
  ```
- **As the last block:** repeats the blocks above it.
  ```
  move 10 steps
  repeat 10
  ```

### Multiple sprites

- Tap **+** to choose a character: Cat, Dog, Bunny or Panda.
- Change the selected sprite's character from the **Character** row.
- Each sprite has its own script. Select a sprite to edit its script.
- New sprites are placed apart from existing ones. Sprites can also be dragged on the stage.
- **Play** runs every sprite's script at the same time. Press it again to stop.

### Hero Feature: collision-based animation swap

When two sprites touch while running, their **move** animations swap.

Example:

| | Before collision | After collision |
|---|---|---|
| Sprite 1 | `move 10 steps` (repeat) | `move -10 steps` |
| Sprite 2 | `move -10 steps` (repeat) | `move 10 steps` |

How it works:

- Collisions are detected with an AABB (axis-aligned bounding box) check after every step, using a hit-box that matches the visible size of the character.
- Only `move` blocks are swapped. Turn, go to, say and think stay with their own sprite.
- Each sprite keeps its own remaining repeat count, so a sprite with `repeat 15` still completes 15 steps after a swap.
- A banner on the stage shows which sprites swapped.
- Sprites that already overlap when Play is pressed do not trigger a swap. A pair can swap again after separating and touching again.

## Tech stack

- React Native 0.73 + Expo SDK 50 (iOS, Android, Web)
- TypeScript 5
- Redux Toolkit 2 + React Redux 9
- React Native Gesture Handler and Reanimated (drag and drop)

## Getting started

### Prerequisites

- Node.js 18 or later
- npm or yarn
- For mobile: Expo Go on your phone, an iOS Simulator (macOS) or an Android Emulator

### Install and run

```bash
git clone https://github.com/Prarthana6207/MIT-Scratch.git
cd MIT-Scratch
npm install
npm start
```

Then press `w` for web, `i` for iOS or `a` for Android, or scan the QR code with Expo Go.

Shortcuts:

```bash
npm run web
npm run ios
npm run android
```

If Expo shows stale code, restart with a clear cache:

```bash
npx expo start --clear
```

## Project structure

```
MIT-Scratch/
├── App.tsx                      Root component (Redux provider, gesture root)
├── src/
│   ├── screens/
│   │   ├── index.ts
│   │   └── MainScreen/
│   │       └── MainScreen.tsx   Editor layout and palette drag/drop
│   ├── components/
│   │   ├── CategorySidebar.tsx  Motion / Looks / Control categories
│   │   ├── BlockPalette.tsx     Available blocks
│   │   ├── BlockComponent.tsx   Renders a block and its inputs
│   │   ├── DraggableBlock.tsx   Draggable palette block
│   │   ├── ScriptArea.tsx       Script of the selected sprite
│   │   └── PreviewStage.tsx     Stage, sprite list, character picker, Play
│   ├── engine/
│   │   ├── AnimationEngine.ts   Runs scripts and swaps moves on collision
│   │   └── CollisionDetector.ts AABB collision detection
│   ├── store/
│   │   ├── index.ts             Redux store
│   │   ├── spritesSlice.ts      Sprites (position, direction, character)
│   │   └── blocksSlice.ts       Scripts per sprite
│   ├── constants/
│   │   ├── blockTemplates.ts    Block definitions and colors
│   │   └── spriteCostumes.ts    Selectable characters
│   ├── types/
│   │   └── index.ts             Shared TypeScript types
│   └── utils/
│       ├── blockUtils.ts
│       └── snapLogic.ts
├── app.json
├── package.json
└── tsconfig.json
```

## How a run works

1. **Play** collects every sprite's script from the store, ordered top to bottom.
2. The animation engine runs all sprites in parallel, one block at a time.
3. Each step updates the sprite in the Redux store, and the stage re-renders.
4. After each step the collision detector checks every pair of sprites.
5. On a new collision the engine swaps the two sprites' move blocks for the rest of the run.

## Block colors

| Category | Color |
|----------|-------|
| Motion | `#4C97FF` |
| Looks | `#9966FF` |
| Control | `#FFAB19` |
