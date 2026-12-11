import { Block, BlockTemplate, BlockInput } from "../types";

export function createBlockFromTemplate(template: BlockTemplate): Block {
  return {
    id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: template.type,
    category: template.category,
    label: template.label,
    color: template.color,
    inputs: template.defaultInputs.map((input, index) => ({
      ...input,
      id: `input-${index}-${Date.now()}`,
    })),
    hasTopNotch: template.hasTopNotch,
    hasBottomTab: template.hasBottomTab,
    isContainer: template.isContainer,
    children: template.isContainer ? [] : undefined,
  };
}

export function cloneBlock(block: Block): Block {
  return {
    ...block,
    id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    inputs: block.inputs.map((input) => ({
      ...input,
      id: `input-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    })),
    children: block.children?.map((child) => cloneBlock(child)),
  };
}

export function canBlocksConnect(topBlock: Block, bottomBlock: Block): boolean {
  return topBlock.hasBottomTab && bottomBlock.hasTopNotch;
}

export function calculateBlockHeight(block: Block): number {
  const baseHeight = 36;
  if (block.isContainer && block.children) {
    const childrenHeight = block.children.reduce(
      (sum, child) => sum + calculateBlockHeight(child),
      0,
    );
    return baseHeight + childrenHeight + 20;
  }
  return baseHeight;
}
