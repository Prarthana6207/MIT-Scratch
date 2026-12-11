import { Sprite } from '../types';

interface BoundingBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const HITBOX_WIDTH = 44;
const HITBOX_HEIGHT = 44;

export class CollisionDetector {
  private onCollisionCallback: (sprite1Id: string, sprite2Id: string) => void;
  private collidedPairs: Set<string> = new Set();

  constructor(onCollision: (sprite1Id: string, sprite2Id: string) => void) {
    this.onCollisionCallback = onCollision;
  }

  checkCollisions(sprites: Sprite[]): void {
    for (let i = 0; i < sprites.length; i++) {
      for (let j = i + 1; j < sprites.length; j++) {
        const sprite1 = sprites[i];
        const sprite2 = sprites[j];

        if (this.areColliding(sprite1, sprite2)) {
          const pairKey = this.getPairKey(sprite1.id, sprite2.id);

          if (!this.collidedPairs.has(pairKey)) {
            this.collidedPairs.add(pairKey);
            this.onCollisionCallback(sprite1.id, sprite2.id);
          }
        } else {
          const pairKey = this.getPairKey(sprite1.id, sprite2.id);
          this.collidedPairs.delete(pairKey);
        }
      }
    }
  }

  prime(sprites: Sprite[]): void {
    this.collidedPairs.clear();
    for (let i = 0; i < sprites.length; i++) {
      for (let j = i + 1; j < sprites.length; j++) {
        if (this.areColliding(sprites[i], sprites[j])) {
          this.collidedPairs.add(this.getPairKey(sprites[i].id, sprites[j].id));
        }
      }
    }
  }

  private areColliding(sprite1: Sprite, sprite2: Sprite): boolean {
    const box1 = this.getBoundingBox(sprite1);
    const box2 = this.getBoundingBox(sprite2);

    return (
      box1.left < box2.right &&
      box1.right > box2.left &&
      box1.top < box2.bottom &&
      box1.bottom > box2.top
    );
  }

  private getBoundingBox(sprite: Sprite): BoundingBox {
    const scale = (sprite.size || 100) / 100;
    const halfWidth = (HITBOX_WIDTH * scale) / 2;
    const halfHeight = (HITBOX_HEIGHT * scale) / 2;

    return {
      left: sprite.position.x - halfWidth,
      right: sprite.position.x + halfWidth,
      top: sprite.position.y - halfHeight,
      bottom: sprite.position.y + halfHeight,
    };
  }

  private getPairKey(id1: string, id2: string): string {
    return id1 < id2 ? `${id1}-${id2}` : `${id2}-${id1}`;
  }

  reset(): void {
    this.collidedPairs.clear();
  }
}
