import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { Block } from '../types';
import { removeBlockFromScript } from '../store/blocksSlice';
import BlockComponent from './BlockComponent';

interface ScriptAreaProps {
  scriptAreaRef: React.RefObject<View>;
  onRunBlocks: (blocks: Block[]) => void;
  compact?: boolean;
}

export default function ScriptArea({
  scriptAreaRef,
  onRunBlocks,
  compact = false,
}: ScriptAreaProps) {
  const [workspaceWidth, setWorkspaceWidth] = useState(0);
  const dispatch = useDispatch();
  const selectedSpriteId = useSelector((state: RootState) => state.sprites.selectedSpriteId);
  const blocks = useSelector((state: RootState) =>
    selectedSpriteId ? state.blocks.scriptArea[selectedSpriteId] || [] : []
  );
  const contentWidth = Math.max(0, workspaceWidth - 40);
  const positionedBlockWidth = Math.min(320, contentWidth);
  const maxBlockLeft = Math.max(0, contentWidth - positionedBlockWidth);

  const handleDeleteBlock = (blockId: string) => {
    if (!selectedSpriteId) return;
    dispatch(removeBlockFromScript({ spriteId: selectedSpriteId, blockId }));
  };

  return (
    <View
      ref={scriptAreaRef}
      onLayout={(event) => setWorkspaceWidth(event.nativeEvent.layout.width)}
      style={[styles.container, compact && styles.compactContainer]}
    >
      {!selectedSpriteId ? (
        <Text style={styles.placeholder}>Select a sprite to start coding</Text>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
          {blocks.length === 0 ? (
            <Text style={styles.placeholder}>
              Drag a copy here to build a script. Palette blocks stay available to reuse.
            </Text>
          ) : (
            <View style={styles.blocksContainer}>
              {blocks.map((block, index) => (
                <View
                  key={block.id}
                  style={[
                    styles.blockRow,
                    block.workspacePosition && {
                      position: 'absolute',
                      left: Math.min(maxBlockLeft, block.workspacePosition.x),
                      top: block.workspacePosition.y,
                      width: positionedBlockWidth,
                    },
                  ]}
                >
                  <TouchableOpacity
                    style={styles.blockWrapper}
                    activeOpacity={1}
                    onPress={() => onRunBlocks(blocks.slice(index))}
                  >
                    <BlockComponent block={block} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteBlock(block.id)}
                  >
                    <Text style={styles.deleteIcon}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

        </ScrollView>
      )}
      {selectedSpriteId && blocks.length > 0 && (
        <View style={[styles.hint, { pointerEvents: 'none' }]}>
          <Text style={styles.hintText}>
            Click a block to run from there, or press ▶ to run the full script.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  compactContainer: {
    flex: 0,
    height: 280,
    borderBottomWidth: 1,
    borderBottomColor: '#DDD',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    minHeight: '100%',
  },
  placeholder: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 50,
    paddingHorizontal: 12,
  },
  blocksContainer: {
    position: 'relative',
    gap: 8,
  },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  blockWrapper: {
    flex: 1,
  },
  deleteButton: {
    marginLeft: 8,
    padding: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
  },
  deleteIcon: {
    fontSize: 18,
  },
  hint: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  hintText: {
    fontSize: 13,
    color: '#1E40AF',
  },
});
