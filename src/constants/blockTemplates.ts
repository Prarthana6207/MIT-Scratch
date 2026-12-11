import { BlockTemplate, BlockType } from '../types';

export const COLORS = {
  motion: '#4C97FF',
  looks: '#9966FF',
  control: '#FFAB19',
};

export const BLOCK_TEMPLATES: BlockTemplate[] = [
  {
    type: 'MOVE' as BlockType,
    category: 'motion',
    label: 'move',
    color: COLORS.motion,
    defaultInputs: [
      { type: 'number', value: 10, placeholder: '10' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: false,
  },
  {
    type: 'TURN_CLOCKWISE' as BlockType,
    category: 'motion',
    label: 'turn ↻',
    color: COLORS.motion,
    defaultInputs: [
      { type: 'number', value: 15, placeholder: '15' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: false,
  },
  {
    type: 'TURN_COUNTER_CLOCKWISE' as BlockType,
    category: 'motion',
    label: 'turn ↺',
    color: COLORS.motion,
    defaultInputs: [
      { type: 'number', value: 15, placeholder: '15' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: false,
  },
  {
    type: 'GOTO_XY' as BlockType,
    category: 'motion',
    label: 'go to x:',
    color: COLORS.motion,
    defaultInputs: [
      { type: 'number', value: 0, placeholder: '0' },
      { type: 'number', value: 0, placeholder: '0' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: false,
  },

  {
    type: 'SAY' as BlockType,
    category: 'looks',
    label: 'say',
    color: COLORS.looks,
    defaultInputs: [
      { type: 'text', value: 'Hello!', placeholder: 'Hello!' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: false,
  },
  {
    type: 'SAY_FOR_SECONDS' as BlockType,
    category: 'looks',
    label: 'say',
    color: COLORS.looks,
    defaultInputs: [
      { type: 'text', value: 'Hello!', placeholder: 'Hello!' },
      { type: 'number', value: 2, placeholder: '2' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: false,
  },
  {
    type: 'THINK' as BlockType,
    category: 'looks',
    label: 'think',
    color: COLORS.looks,
    defaultInputs: [
      { type: 'text', value: 'Hmm...', placeholder: 'Hmm...' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: false,
  },
  {
    type: 'THINK_FOR_SECONDS' as BlockType,
    category: 'looks',
    label: 'think',
    color: COLORS.looks,
    defaultInputs: [
      { type: 'text', value: 'Hmm...', placeholder: 'Hmm...' },
      { type: 'number', value: 2, placeholder: '2' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: false,
  },

  {
    type: 'REPEAT' as BlockType,
    category: 'control',
    label: 'repeat',
    color: COLORS.control,
    defaultInputs: [
      { type: 'number', value: 10, placeholder: '10' }
    ],
    hasTopNotch: true,
    hasBottomTab: true,
    isContainer: true,
  },
];
