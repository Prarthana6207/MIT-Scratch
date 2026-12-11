import React, { useRef, useState } from 'react';
import { ScrollView, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import CategorySidebar from '../../components/CategorySidebar';
import BlockPalette from '../../components/BlockPalette';
import ScriptArea from '../../components/ScriptArea';
import PreviewStage from '../../components/PreviewStage';
import { RootState } from '../../store';
import { Block, BlockTemplate } from '../../types';
import { createBlockFromTemplate } from '../../utils/blockUtils';
import { addBlockToScript } from '../../store/blocksSlice';
import { updateSpritePosition, updateSpriteRotation, updateSpriteBubble } from '../../store/spritesSlice';
import { AnimationEngine, orderScript } from '../../engine/AnimationEngine';
import BlockComponent from '../../components/BlockComponent';

interface DragPreview {
  template: BlockTemplate;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
}

export default function MainScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 900;
  const dispatch = useDispatch();
  const sprites = useSelector((state: RootState) => state.sprites.sprites);
  const selectedSpriteId = useSelector((state: RootState) => state.sprites.selectedSpriteId);
  const selectedSprite = sprites.find((sprite) => sprite.id === selectedSpriteId);
  const scriptAreaRef = useRef<View>(null);
  const rootRef = useRef<View>(null);
  const rootOrigin = useRef({ x: 0, y: 0 });
  const dragToken = useRef(0);
  const dragUpdateFrame = useRef<number | null>(null);
  const pendingDragPosition = useRef<{ x: number; y: number } | null>(null);
  const [dragPreview, setDragPreview] = useState<DragPreview | null>(null);

  const runBlocks = (blocks: Block[]) => {
    if (!selectedSprite) return;

    const engine = new AnimationEngine(
      (spriteId, updates) => {
        if (updates.position) {
          dispatch(updateSpritePosition({ id: spriteId, position: updates.position }));
        }
        if (updates.rotation !== undefined) {
          dispatch(updateSpriteRotation({ id: spriteId, rotation: updates.rotation }));
        }
        if (updates.speechBubble !== undefined) {
          dispatch(updateSpriteBubble({ id: spriteId, bubble: updates.speechBubble }));
        }
      },
    );

    void engine.executeAll([{ ...selectedSprite, scriptChain: orderScript(blocks) }]).catch((error) => {
      console.error('Block execution error:', error);
    });
  };

  const handleRunTemplate = (template: BlockTemplate) => {
    runBlocks([createBlockFromTemplate(template)]);
  };

  const handleDragStart = (
    template: BlockTemplate,
    x: number,
    y: number,
    offsetX: number,
    offsetY: number,
  ) => {
    const token = ++dragToken.current;
    rootRef.current?.measureInWindow((left, top) => {
      if (token !== dragToken.current) return;
      rootOrigin.current = { x: left, y: top };
      setDragPreview({ template, x, y, offsetX, offsetY });
    });
  };

  const handleDragMove = (_template: BlockTemplate, x: number, y: number) => {
    pendingDragPosition.current = { x, y };
    if (dragUpdateFrame.current !== null) return;

    dragUpdateFrame.current = requestAnimationFrame(() => {
      const position = pendingDragPosition.current;
      if (position) {
        setDragPreview((current) => current && { ...current, ...position });
      }
      dragUpdateFrame.current = null;
    });
  };

  const handleDropTemplate = (template: BlockTemplate, dropX: number, dropY: number) => {
    dragToken.current += 1;
    if (!selectedSpriteId || !scriptAreaRef.current) {
      setDragPreview(null);
      return;
    }

    scriptAreaRef.current.measureInWindow((left, top, width, height) => {
      const droppedInside =
        dropX >= left &&
        dropX <= left + width &&
        dropY >= top &&
        dropY <= top + height;

      if (droppedInside) {
        const contentWidth = Math.max(0, width - 40);
        const blockWidth = Math.min(320, contentWidth);
        const maxX = Math.max(0, contentWidth - blockWidth);
        dispatch(addBlockToScript({
          spriteId: selectedSpriteId,
          block: createBlockFromTemplate(template),
          position: {
            x: Math.min(maxX, Math.max(0, dropX - left - 20)),
            y: Math.max(0, dropY - top - 20),
          },
        }));
        requestAnimationFrame(() => setDragPreview(null));
      } else {
        setDragPreview(null);
      }
    });
  };

  const handleDragCancel = () => {
    dragToken.current += 1;
    setDragPreview(null);
  };

  const editorPanels = (
    <>
      <CategorySidebar horizontal={compact} />
      <BlockPalette
        compact={compact}
        onRunTemplate={handleRunTemplate}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDropTemplate={handleDropTemplate}
        onDragCancel={handleDragCancel}
      />
      <ScriptArea
        scriptAreaRef={scriptAreaRef}
        onRunBlocks={runBlocks}
        compact={compact}
      />
      <PreviewStage compact={compact} />
    </>
  );

  return (
    <View ref={rootRef} style={styles.root}>
      {compact ? (
        <ScrollView style={styles.mobileScroll} contentContainerStyle={styles.mobileContainer}>
          {editorPanels}
        </ScrollView>
      ) : (
        <View style={styles.container}>{editorPanels}</View>
      )}
      {dragPreview && (
        <View
          style={[
            styles.dragOverlay,
            {
              pointerEvents: 'none',
              left: dragPreview.x - rootOrigin.current.x - dragPreview.offsetX,
              top: dragPreview.y - rootOrigin.current.y - dragPreview.offsetY,
              width: compact ? width - 20 : 260,
            },
          ]}
        >
          <BlockComponent template={dragPreview.template} isTemplate />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    overflow: 'visible',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#fff',
  },
  mobileScroll: {
    flex: 1,
    backgroundColor: '#fff',
  },
  mobileContainer: {
    backgroundColor: '#fff',
    paddingBottom: 16,
  },
  dragOverlay: {
    position: 'absolute',
    zIndex: 10000,
    elevation: 10000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
