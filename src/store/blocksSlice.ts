import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Block } from '../types';

interface BlocksState {
  scriptArea: { [spriteId: string]: Block[] };
}

const initialState: BlocksState = {
  scriptArea: {},
};

const blocksSlice = createSlice({
  name: 'blocks',
  initialState,
  reducers: {
    addBlockToScript: (state, action: PayloadAction<{
      spriteId: string;
      block: Block;
      index?: number;
      position?: { x: number; y: number };
    }>) => {
      const { spriteId, block, index, position } = action.payload;
      if (!state.scriptArea[spriteId]) {
        state.scriptArea[spriteId] = [];
      }
      if (position) {
        block.workspacePosition = position;
      }
      if (index !== undefined) {
        state.scriptArea[spriteId].splice(index, 0, block);
      } else {
        state.scriptArea[spriteId].push(block);
      }
    },
    removeBlockFromScript: (state, action: PayloadAction<{ spriteId: string; blockId: string }>) => {
      const { spriteId, blockId } = action.payload;
      if (state.scriptArea[spriteId]) {
        state.scriptArea[spriteId] = state.scriptArea[spriteId].filter(b => b.id !== blockId);
      }
    },
    updateBlockInput: (state, action: PayloadAction<{ spriteId: string; blockId: string; inputIndex: number; value: any }>) => {
      const { spriteId, blockId, inputIndex, value } = action.payload;
      const block = state.scriptArea[spriteId]?.find(b => b.id === blockId);
      if (block && block.inputs[inputIndex]) {
        block.inputs[inputIndex].value = value;
      }
    },
    clearScript: (state, action: PayloadAction<string>) => {
      state.scriptArea[action.payload] = [];
    },
    reorderBlocks: (state, action: PayloadAction<{ spriteId: string; blocks: Block[] }>) => {
      state.scriptArea[action.payload.spriteId] = action.payload.blocks;
    },
  },
});

export const {
  addBlockToScript,
  removeBlockFromScript,
  updateBlockInput,
  clearScript,
  reorderBlocks,
} = blocksSlice.actions;

export default blocksSlice.reducer;
