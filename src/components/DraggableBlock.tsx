import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { BlockTemplate } from '../types';
import BlockComponent from './BlockComponent';

interface DraggableBlockProps {
  template: BlockTemplate;
  onPress: () => void;
  onDragStart: (
    template: BlockTemplate,
    x: number,
    y: number,
    offsetX: number,
    offsetY: number,
  ) => void;
  onDragMove: (template: BlockTemplate, x: number, y: number) => void;
  onDrop: (x: number, y: number) => void;
  onDragCancel: () => void;
}

export default function DraggableBlock({
  template,
  onPress,
  onDragStart,
  onDragMove,
  onDrop,
  onDragCancel,
}: DraggableBlockProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);

  const panGesture = Gesture.Pan();
  if (Platform.OS === 'web') {
    panGesture.minDistance(5);
  } else {
    panGesture.activateAfterLongPress(180);
  }
  panGesture
    .onStart((event) => {
      isDragging.value = true;
      runOnJS(onDragStart)(template, event.absoluteX, event.absoluteY, event.x, event.y);
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
      runOnJS(onDragMove)(template, event.absoluteX, event.absoluteY);
    })
    .onEnd((event) => {
      runOnJS(onDrop)(event.absoluteX, event.absoluteY);
    })
    .onFinalize((_event, success) => {
      isDragging.value = false;
      translateX.value = 0;
      translateY.value = 0;
      if (!success) runOnJS(onDragCancel)();
    });

  const tapGesture = Gesture.Tap()
    .maxDuration(250)
    .maxDistance(4)
    .onEnd((_event, success) => {
      if (success) runOnJS(onPress)();
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    zIndex: isDragging.value ? 1000 : 1,
    opacity: isDragging.value ? 0 : 1,
  }));

  return (
    <GestureDetector gesture={Gesture.Race(panGesture, tapGesture)}>
      <Animated.View style={[styles.container, animatedStyle]}>
        <BlockComponent template={template} isTemplate />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
});
