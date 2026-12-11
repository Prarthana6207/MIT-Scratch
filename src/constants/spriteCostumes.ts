export interface SpriteCostume {
  id: string;
  name: string;
  emoji: string;
}

export const SPRITE_COSTUMES: SpriteCostume[] = [
  { id: 'cat', name: 'Cat', emoji: '🐱' },
  { id: 'dog', name: 'Dog', emoji: '🐶' },
  { id: 'bunny', name: 'Bunny', emoji: '🐰' },
  { id: 'panda', name: 'Panda', emoji: '🐼' },
];

export function getCostume(id: string | undefined): SpriteCostume {
  return SPRITE_COSTUMES.find((c) => c.id === id) ?? SPRITE_COSTUMES[0];
}
