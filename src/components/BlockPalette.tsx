import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { BLOCK_TEMPLATES } from '../constants/blockTemplates';
import { BlockTemplate } from '../types';
import DraggableBlock from './DraggableBlock';

interface BlockPaletteProps {
  onRunTemplate: (template: BlockTemplate) => void;
  onDragStart: (
    template: BlockTemplate,
    x: number,
    y: number,
    offsetX: number,
    offsetY: number,
  ) => void;
  onDragMove: (template: BlockTemplate, x: number, y: number) => void;
  onDropTemplate: (template: BlockTemplate, x: number, y: number) => void;
  onDragCancel: () => void;
  compact?: boolean;
}

export default function BlockPalette({
  onRunTemplate,
  onDragStart,
  onDragMove,
  onDropTemplate,
  onDragCancel,
  compact = false,
}: BlockPaletteProps) {
  const categories = [
    { title: 'Motion', key: 'motion' },
    { title: 'Looks', key: 'looks' },
    { title: 'Control', key: 'control' },
  ] as const;

  const content = categories.map((category) => (
    <View key={category.key}>
      <Text style={styles.categoryTitle}>{category.title}</Text>
      {BLOCK_TEMPLATES.filter((template) => template.category === category.key).map((template) => (
        <View key={template.type} style={styles.blockWrapper}>
          <DraggableBlock
            template={template}
            onPress={() => onRunTemplate(template)}
            onDragStart={onDragStart}
            onDragMove={onDragMove}
            onDrop={(x, y) => onDropTemplate(template, x, y)}
            onDragCancel={onDragCancel}
          />
        </View>
      ))}
    </View>
  ));

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      {compact ? (
        <View style={styles.compactContent}>{content}</View>
      ) : (
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {content}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 280,
    backgroundColor: '#F9F9F9',
    borderRightWidth: 1,
    borderRightColor: '#DDD',
  },
  compactContainer: {
    width: '100%',
    borderRightWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#DDD',
  },
  compactContent: {
    padding: 10,
  },
  scrollView: {
    flex: 1,
    padding: 10,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#575E75',
    marginBottom: 8,
    marginTop: 8,
  },
  blockWrapper: {
    marginBottom: 8,
  },
});
