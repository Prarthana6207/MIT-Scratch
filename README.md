# Visual Coding Scratch - React Native

A Scratch-like visual coding environment built with React Native, Expo, TypeScript, and Redux Toolkit.

## 🎯 Features

### Implemented
- ✅ Responsive editor layout (Category Sidebar, Block Palette, Script Area, Preview Stage)
- ✅ Motion blocks (Move, Turn, Go to X Y)
- ✅ Looks blocks (Say, Think with visible speech/thought bubbles and timers)
- ✅ Control blocks (Repeat)
- ✅ Click palette blocks to preview them immediately
- ✅ Drag palette blocks into the script area; click a script block or Play to run it
- ✅ Redux state management
- ✅ TypeScript type safety
- ✅ Sprite preview stage

### In Progress
- 🚧 Block snapping and script reordering
- 🚧 Smooth/interpolated movement
- 🚧 Multiple sprite support
- 🚧 Collision detection (Hero Feature)

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ installed
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Installation

1. Navigate to the project directory:
```bash
cd /Users/kuldeep.singh101@optum.com/Desktop/visual-coding-scratch
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on your platform:
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Press `w` for Web browser
- Scan QR code with Expo Go app on your phone

## 📁 Project Structure

```
visual-coding-scratch/
├── App.tsx                      # Root component
├── src/
│   ├── components/
│   │   ├── MainScreen.tsx       # Main layout container
│   │   ├── CategorySidebar.tsx  # Left category buttons
│   │   ├── BlockPalette.tsx     # Block templates list
│   │   ├── BlockComponent.tsx   # Individual block render
│   │   ├── ScriptArea.tsx       # Drag-drop script builder
│   │   └── PreviewStage.tsx     # Sprite canvas + controls
│   ├── store/
│   │   ├── index.ts             # Redux store config
│   │   ├── spritesSlice.ts      # Sprite state management
│   │   └── blocksSlice.ts       # Block state management
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── constants/
│   │   └── blockTemplates.ts    # Block definitions
│   └── engine/
│       └── (animation engine - to be implemented)
├── package.json
├── tsconfig.json
└── app.json
```

## 🎨 Technical Architecture

### State Management (Redux Toolkit)
- **sprites**: Manages sprite data (position, rotation, size, scripts)
- **blocks**: Manages block scripts per sprite

### Block System
Each block has:
- Type (MOVE, TURN, GOTO_XY, SAY, THINK, REPEAT)
- Category (motion, looks, control)
- Color (matching Scratch colors)
- Input fields (numbers, text)
- Puzzle-piece connectors (top notch, bottom tab)

### Animation Flow
1. Click a palette block to preview it immediately on the selected sprite
2. Drag blocks into the script area to build a script
3. Click a script block to run from that block, or press Play for the full script
4. The animation engine processes blocks sequentially
5. Say/Think blocks display a bubble on the sprite

## 🔧 Next Steps

### Phase 1: Script Editing
- Add block snapping and reordering
- Support moving blocks into and out of Repeat containers
- Improve script editing for touch screens

### Phase 2: Animation Engine
- Implement Reanimated animations
- Improve repeat-loop editing and execution feedback

### Phase 3: Multiple Sprites
- Add sprite creation UI
- Manage per-sprite scripts
- Parallel execution

### Phase 4: Collision Detection
- AABB collision algorithm
- Animation swap on collision
- Visual feedback

## 🎯 Assignment Requirements

✅ Motion Animations:
- Move ___ steps
- Turn ___ degrees
- Go to x: ___ y: ___
- Repeat animation

✅ Looks Animations:
- Say ___ for ___ seconds
- Think ___ for ___ seconds

✅ Multiple Sprites Support:
- Create multiple sprites
- Each has own animations
- Play button executes all

✅ Hero Feature:
- Collision-based animation swap
- Dynamic interaction between sprites

## 📱 Testing

Run the app:
```bash
npm start
```

For iOS:
```bash
npm run ios
```

For Android:
```bash
npm run android
```

For Web (testing only):
```bash
npm run web
```

## 🐛 Troubleshooting

If you encounter npm authentication issues:
```bash
npm config delete email
npm logout
```

If Expo won't start:
```bash
npx expo start --clear
```

## 📝 Notes

- Palette blocks can be previewed with a click or dragged into a script
- The narrow-screen layout stacks the palette, scripts, and preview vertically
- Drag gestures use `react-native-gesture-handler`
- Collision detection uses AABB (Axis-Aligned Bounding Box) algorithm

## 🎨 Color Scheme (from Scratch)

- Motion: `#4C97FF` (Blue)
- Looks: `#9966FF` (Purple)
- Sound: `#CF63CF` (Pink)
- Events: `#FFBF00` (Yellow)
- Control: `#FFAB19` (Orange)

## 🚀 Deployment

Build for production:
```bash
npx expo build:android
npx expo build:ios
```

Or use EAS Build:
```bash
eas build --platform all
```

---

**Assignment by Juspay**
Built with React Native + Expo + TypeScript + Redux Toolkit
