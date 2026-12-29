# Visual Coding Scratch

**Live Demo:** [https://mit-scratch-eight.vercel.app/]

A Scratch-inspired visual coding playground built with React Native, Expo and TypeScript. It allows users to create scripts using visual blocks, control multiple sprites and run their animations together.

## Features

### 1. Motion

- Move a sprite by a specified number of steps.
- Turn clockwise or counterclockwise by specified degrees.
- Move a sprite to specific X and Y coordinates.
- Repeat blocks to execute animations multiple times.

### 2. Looks

- Display a speech bubble using the Say block.
- Display a thought bubble using the Think block.
- Set the duration for both Say and Think blocks.

### 3. Drag and Drop

- Drag blocks from the category palette into the script area.
- Arrange blocks to create a sequence of instructions.
- Edit block values directly.
- Run an individual block or execute the complete script.
- Remove blocks when no longer needed.

### 4. Multiple Sprites

- Add multiple sprites (Cat, Dog, Bunny and Panda).
- Each sprite maintains its own script.
- Select a sprite to view and edit its instructions.
- Run all sprite animations simultaneously using the Play button.

### 5. Collision-Based Animation Swap (Hero Feature)

When two moving sprites collide, their movement instructions are swapped.

For example:

| Before Collision | After Collision |
|---|---|
| Sprite 1: Move 10 steps | Sprite 1: Move -10 steps |
| Sprite 2: Move -10 steps | Sprite 2: Move 10 steps |

- Collision detection uses AABB (Axis-Aligned Bounding Box).
- Only Move instructions are swapped; other instructions remain unchanged.
- Each sprite maintains its own repeat count.
- Sprites can trigger another swap after separating and colliding again.

## Tech Stack

- React Native
- Expo SDK 50
- TypeScript
- Redux Toolkit
- React Native Gesture Handler
- React Native Reanimated

## Getting Started

### Installation

Follow these three steps to run the project locally.

**1. Clone the repository**

```bash
git clone https://github.com/Prarthana6207/MIT-Scratch.git
```

**2. Go to the project directory and install dependencies**

```bash
cd MIT-Scratch
npm install
```

**3. Start the project on web**

```bash
npm start
```

Then open the web option in the Expo terminal, or run:

```bash
npm run web
```

## Build for Web

```bash
npm run build
```

The production web build is generated in the `dist` directory.

## Project Structure

```text
MIT-Scratch/
├── App.tsx
├── src/
│   ├── components/
│   ├── screens/
│   ├── engine/
│   ├── store/
│   ├── constants/
│   ├── types/
│   └── utils/
├── app.json
├── package.json
└── tsconfig.json
```
