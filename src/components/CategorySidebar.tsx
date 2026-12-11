import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BlockCategory } from '../types';

const categories: { key: BlockCategory; label: string; color: string }[] = [
  { key: 'motion', label: 'Motion', color: '#4C97FF' },
  { key: 'looks', label: 'Looks', color: '#9966FF' },
  { key: 'control', label: 'Control', color: '#FFAB19' },
];

export default function CategorySidebar({ horizontal = false }: { horizontal?: boolean }) {
  const [selectedCategory, setSelectedCategory] = useState<BlockCategory>('motion');

  return (
    <View style={[styles.container, horizontal && styles.horizontalContainer]}>
      {categories.map((category) => (
        <TouchableOpacity
          key={category.key}
          style={[
            styles.categoryButton,
            horizontal && styles.horizontalCategoryButton,
            { borderLeftColor: category.color },
            selectedCategory === category.key && styles.selectedCategory,
          ]}
          onPress={() => setSelectedCategory(category.key)}
        >
          <View style={[styles.colorCircle, horizontal && styles.horizontalColorCircle, { backgroundColor: category.color }]} />
          <Text style={styles.categoryText}>{category.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 80,
    backgroundColor: '#E8F1FF',
    paddingTop: 10,
  },
  horizontalContainer: {
    width: '100%',
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 0,
  },
  categoryButton: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
  },
  horizontalCategoryButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 2,
    borderLeftWidth: 0,
    borderBottomWidth: 3,
  },
  selectedCategory: {
    backgroundColor: '#D7E5FF',
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginBottom: 4,
  },
  horizontalColorCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginBottom: 0,
    marginRight: 4,
  },
  categoryText: {
    fontSize: 11,
    color: '#575E75',
    textAlign: 'center',
  },
});
