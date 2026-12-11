export type BlockType =
  | 'MOVE'
  | 'TURN_CLOCKWISE'
  | 'TURN_COUNTER_CLOCKWISE'
  | 'GOTO_XY'
  | 'SAY'
  | 'SAY_FOR_SECONDS'
  | 'THINK'
  | 'THINK_FOR_SECONDS'
  | 'REPEAT';

export type BlockCategory = 'motion' | 'looks' | 'control';

export interface BlockInput {
  id: string;
  type: 'number' | 'text' | 'dropdown';
  value: any;
  placeholder?: string;
  options?: string[];
}

export interface Block {
  id: string;
  type: BlockType;
  category: BlockCategory;
  label: string;
  color: string;
  inputs: BlockInput[];
  hasTopNotch: boolean;
  hasBottomTab: boolean;
  isContainer: boolean;
  children?: Block[];
  workspacePosition?: Position;
}

export interface Position {
  x: number;
  y: number;
}

export interface Sprite {
  id: string;
  name: string;
  position: Position;
  rotation: number;
  size: number;
  visible: boolean;
  imageUri: string;
  width: number;
  height: number;
  scriptChain: Block[];
  isAnimating: boolean;
  currentBlockIndex: number;
  speechBubble?: SpriteBubble | null;
}

export interface SpriteBubble {
  type: 'say' | 'think';
  text: string;
}

export interface AnimationState {
  isPlaying: boolean;
  currentSprite: string | null;
}

export interface RootState {
  sprites: {
    sprites: Sprite[];
    selectedSpriteId: string | null;
  };
  blocks: {
    scriptArea: { [spriteId: string]: Block[] };
  };
  animation: AnimationState;
}

export interface BlockTemplate {
  type: BlockType;
  category: BlockCategory;
  label: string;
  color: string;
  defaultInputs: Omit<BlockInput, 'id'>[];
  hasTopNotch: boolean;
  hasBottomTab: boolean;
  isContainer: boolean;
}
