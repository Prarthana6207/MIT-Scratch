import { Block, Sprite, Position, SpriteBubble } from '../types';

type Program = Generator<Block, void, unknown>;

export type CollisionHandler = (sprite1Id: string, sprite2Id: string) => void;

export function toNumber(value: unknown): number {
  const n = typeof value === 'number' ? value : parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}

export function orderScript(blocks: Block[]): Block[] {
  return blocks
    .map((block, index) => ({ block, index }))
    .sort((a, b) => {
      const ay = a.block.workspacePosition?.y;
      const by = b.block.workspacePosition?.y;
      if (ay === undefined || by === undefined || ay === by) return a.index - b.index;
      return ay - by;
    })
    .map(({ block }) => block);
}

function* runBlocks(blocks: Block[]): Program {
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.type === 'REPEAT') {
      const hasChildren = !!block.children && block.children.length > 0;
      const below = blocks.slice(i + 1).filter((b) => b.type !== 'REPEAT');
      const above = blocks.slice(0, i).filter((b) => b.type !== 'REPEAT');
      const body = hasChildren ? block.children! : below.length > 0 ? below : above;
      const times = Math.max(0, Math.floor(toNumber(block.inputs[0]?.value)));
      const extra = !hasChildren && below.length === 0 ? Math.max(0, times - 1) : times;
      for (let t = 0; t < extra; t++) {
        yield* runBlocks(body);
      }
      if (!hasChildren) return;
    } else {
      yield block;
    }
  }
}

export class AnimationEngine {
  private isRunning = false;
  private updateSpriteCallback: (spriteId: string, updates: Partial<Sprite>) => void;
  private onCollision?: CollisionHandler;
  private checkCollisions?: (sprites: Sprite[]) => void;

  private sprites = new Map<string, Sprite>();
  private programs = new Map<string, Program>();
  private actions = new Map<string, Block[]>();
  private actionSource = new Map<string, string>();

  constructor(
    updateSprite: (spriteId: string, updates: Partial<Sprite>) => void,
    checkCollisions?: (sprites: Sprite[]) => void,
  ) {
    this.updateSpriteCallback = updateSprite;
    this.checkCollisions = checkCollisions;
  }

  async executeAll(sprites: Sprite[]) {
    this.isRunning = true;
    this.sprites.clear();
    this.programs.clear();
    this.actions.clear();
    this.actionSource.clear();

    for (const sprite of sprites) {
      const live = { ...sprite, position: { ...sprite.position } };
      this.sprites.set(sprite.id, live);
      this.programs.set(sprite.id, runBlocks(sprite.scriptChain));
      this.actions.set(sprite.id, sprite.scriptChain.filter((b) => b.type === 'MOVE'));
      this.actionSource.set(sprite.id, sprite.id);
    }

    await Promise.all(sprites.map((sprite) => this.executeSprite(sprite.id)));

    this.isRunning = false;
  }

  stop() {
    this.isRunning = false;
  }

  getLiveSprites(): Sprite[] {
    return Array.from(this.sprites.values());
  }

  swapPrograms(sprite1Id: string, sprite2Id: string): boolean {
    const src1 = this.actionSource.get(sprite1Id);
    const src2 = this.actionSource.get(sprite2Id);
    if (!src1 || !src2) return false;
    if (!this.actions.get(src1)?.length || !this.actions.get(src2)?.length) return false;
    this.actionSource.set(sprite1Id, src2);
    this.actionSource.set(sprite2Id, src1);
    return true;
  }

  private resolveAction(spriteId: string, ownBlock: Block): Block {
    if (ownBlock.type !== 'MOVE') return ownBlock;
    const sourceId = this.actionSource.get(spriteId);
    if (!sourceId || sourceId === spriteId) return ownBlock;
    const own = this.actions.get(spriteId) ?? [];
    const other = this.actions.get(sourceId) ?? [];
    if (other.length === 0) return ownBlock;
    const index = Math.max(0, own.indexOf(ownBlock));
    return other[index % other.length];
  }

  private async executeSprite(spriteId: string) {
    const program = this.programs.get(spriteId);
    const sprite = this.sprites.get(spriteId);
    if (!program || !sprite) return;

    while (this.isRunning) {
      const next = program.next();
      if (next.done) break;
      await this.executeBlock(sprite, this.resolveAction(spriteId, next.value));
      this.checkCollisions?.(this.getLiveSprites());
    }
  }

  private async executeBlock(sprite: Sprite, block: Block): Promise<void> {
    const n = (i: number) => toNumber(block.inputs[i]?.value);
    switch (block.type) {
      case 'MOVE':
        return this.animateMove(sprite, n(0));
      case 'TURN_CLOCKWISE':
        return this.animateTurn(sprite, n(0));
      case 'TURN_COUNTER_CLOCKWISE':
        return this.animateTurn(sprite, -n(0));
      case 'GOTO_XY':
        return this.animateGoTo(sprite, n(0), n(1));
      case 'SAY':
        return this.showBubble(sprite, { type: 'say', text: String(block.inputs[0]?.value ?? '') }, 0);
      case 'SAY_FOR_SECONDS':
        return this.showBubble(sprite, { type: 'say', text: String(block.inputs[0]?.value ?? '') }, n(1));
      case 'THINK':
        return this.showBubble(sprite, { type: 'think', text: String(block.inputs[0]?.value ?? '') }, 0);
      case 'THINK_FOR_SECONDS':
        return this.showBubble(sprite, { type: 'think', text: String(block.inputs[0]?.value ?? '') }, n(1));
    }
  }

  private async animateMove(sprite: Sprite, steps: number): Promise<void> {
    const radians = (sprite.rotation * Math.PI) / 180;
    const newPosition: Position = {
      x: this.roundCoordinate(sprite.position.x + steps * Math.sin(radians)),
      y: this.roundCoordinate(sprite.position.y + steps * Math.cos(radians)),
    };
    this.applySpriteUpdates(sprite, { position: newPosition });
    await this.sleep(500);
  }

  private async animateTurn(sprite: Sprite, degrees: number): Promise<void> {
    this.applySpriteUpdates(sprite, { rotation: sprite.rotation + degrees });
    await this.sleep(300);
  }

  private async animateGoTo(sprite: Sprite, x: number, y: number): Promise<void> {
    this.applySpriteUpdates(sprite, { position: { x, y } });
    await this.sleep(500);
  }

  private applySpriteUpdates(sprite: Sprite, updates: Partial<Sprite>): void {
    Object.assign(sprite, updates);
    this.updateSpriteCallback(sprite.id, updates);
  }

  private roundCoordinate(value: number): number {
    const rounded = Number(value.toFixed(10));
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  private async showBubble(sprite: Sprite, bubble: SpriteBubble, seconds: number): Promise<void> {
    this.applySpriteUpdates(sprite, { speechBubble: bubble });
    if (seconds <= 0) return;
    await this.sleep(seconds * 1000);
    if (sprite.speechBubble === bubble) {
      this.applySpriteUpdates(sprite, { speechBubble: null });
    }
  }

  private sleep(ms: number) {
    return new Promise<void>((resolve) => setTimeout(resolve, ms));
  }
}
