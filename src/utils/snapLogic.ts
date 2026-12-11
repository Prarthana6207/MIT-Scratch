import { Block } from '../types';

const SNAP_THRESHOLD = 30;

export interface BlockPosition {
  block: Block;
  x: number;
  y: number;
  height: number;
}

export interface SnapResult {
  shouldSnap: boolean;
  targetBlockId?: string;
  snapPosition: 'above' | 'below' | 'inside' | 'none';
  snapX: number;
  snapY: number;
  insertIndex?: number;
}

export function findSnapTarget(
  draggingBlock: Block,
  dragX: number,
  dragY: number,
  existingBlocks: BlockPosition[],
  scriptAreaBounds: { x: number; y: number; width: number; height: number }
): SnapResult {
  const isInScriptArea =
    dragX >= scriptAreaBounds.x &&
    dragX <= scriptAreaBounds.x + scriptAreaBounds.width &&
    dragY >= scriptAreaBounds.y &&
    dragY <= scriptAreaBounds.y + scriptAreaBounds.height;

  if (!isInScriptArea) {
    return {
      shouldSnap: false,
      snapPosition: 'none',
      snapX: dragX,
      snapY: dragY,
    };
  }

  if (existingBlocks.length === 0) {
    return {
      shouldSnap: true,
      snapPosition: 'none',
      snapX: scriptAreaBounds.x + 20,
      snapY: scriptAreaBounds.y + 20,
      insertIndex: 0,
    };
  }

  const sortedBlocks = [...existingBlocks].sort((a, b) => a.y - b.y);

  for (let i = 0; i < sortedBlocks.length; i++) {
    const { block, y, height } = sortedBlocks[i];
    const bottomY = y + height;

    if (Math.abs(dragY - bottomY) < SNAP_THRESHOLD) {
      if (block.hasBottomTab && draggingBlock.hasTopNotch) {
        return {
          shouldSnap: true,
          targetBlockId: block.id,
          snapPosition: 'below',
          snapX: sortedBlocks[i].x,
          snapY: bottomY + 2,
          insertIndex: i + 1,
        };
      }
    }

    if (Math.abs(dragY - y) < SNAP_THRESHOLD) {
      if (draggingBlock.hasBottomTab && block.hasTopNotch) {
        return {
          shouldSnap: true,
          targetBlockId: block.id,
          snapPosition: 'above',
          snapX: sortedBlocks[i].x,
          snapY: y - calculateBlockHeight(draggingBlock) - 2,
          insertIndex: i,
        };
      }
    }

    if (block.isContainer) {
      const containerInsideY = y + 40;
      const containerInsideX = sortedBlocks[i].x + 20;

      if (
        dragY > y &&
        dragY < bottomY &&
        Math.abs(dragY - containerInsideY) < SNAP_THRESHOLD
      ) {
        return {
          shouldSnap: true,
          targetBlockId: block.id,
          snapPosition: 'inside',
          snapX: containerInsideX,
          snapY: containerInsideY,
          insertIndex: 0,
        };
      }
    }
  }

  const lastBlock = sortedBlocks[sortedBlocks.length - 1];
  const suggestedY = lastBlock.y + lastBlock.height + 10;

  return {
    shouldSnap: true,
    snapPosition: 'none',
    snapX: scriptAreaBounds.x + 20,
    snapY: Math.max(dragY, suggestedY),
    insertIndex: sortedBlocks.length,
  };
}

export function calculateBlockHeight(block: Block): number {
  const baseHeight = 40;
  if (block.isContainer && block.children && block.children.length > 0) {
    const childrenHeight = block.children.reduce(
      (sum, child) => sum + calculateBlockHeight(child),
      0
    );
    return baseHeight + childrenHeight + 20;
  }
  return baseHeight;
}

export function isValidDrop(
  block: Block,
  dropX: number,
  dropY: number,
  scriptAreaBounds: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    dropX >= scriptAreaBounds.x &&
    dropX <= scriptAreaBounds.x + scriptAreaBounds.width &&
    dropY >= scriptAreaBounds.y &&
    dropY <= scriptAreaBounds.y + scriptAreaBounds.height
  );
}
