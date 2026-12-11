import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import {
  updateSpritePosition,
  updateSpriteRotation,
  updateSpriteBubble,
  addSprite,
  selectSprite,
  updateSpriteProperty,
} from '../store/spritesSlice';
import { AnimationEngine, orderScript } from '../engine/AnimationEngine';
import { CollisionDetector } from '../engine/CollisionDetector';
import { Position, Sprite } from '../types';
import { SPRITE_COSTUMES, SpriteCostume, getCostume } from '../constants/spriteCostumes';

interface DraggableStageSpriteProps {
  sprite: Sprite;
  selected: boolean;
  stageWidth: number;
  onPositionChange: (id: string, position: Position) => void;
}

function DraggableStageSprite({
  sprite,
  selected,
  stageWidth,
  onPositionChange,
}: DraggableStageSpriteProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const startX = useSharedValue(sprite.position.x);
  const startY = useSharedValue(sprite.position.y);
  const isDragging = useSharedValue(false);
  const lastPosition = useRef(sprite.position);

  useLayoutEffect(() => {
    const positionChanged =
      sprite.position.x !== lastPosition.current.x ||
      sprite.position.y !== lastPosition.current.y;
    lastPosition.current = sprite.position;

    if (positionChanged) {
      translateX.value = 0;
      translateY.value = 0;
      isDragging.value = false;
    }
  }, [sprite.position.x, sprite.position.y, translateX, translateY, isDragging]);

  const panGesture = Gesture.Pan()
    .minDistance(4)
    .onStart(() => {
      startX.value = sprite.position.x;
      startY.value = sprite.position.y;
      translateX.value = 0;
      translateY.value = 0;
      isDragging.value = true;
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const maxX = Math.max(0, stageWidth / 2 - 40);
      const x = Math.max(-maxX, Math.min(maxX, startX.value + event.translationX));
      const y = Math.max(-140, Math.min(140, startY.value - event.translationY));
      runOnJS(onPositionChange)(sprite.id, { x, y });
      if (x === startX.value && y === startY.value) {
        translateX.value = 0;
        translateY.value = 0;
        isDragging.value = false;
      }
    })
    .onFinalize((_event, success) => {
      if (!success) {
        translateX.value = 0;
        translateY.value = 0;
        isDragging.value = false;
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    zIndex: isDragging.value ? 10 : 1,
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.sprite,
          {
            left: sprite.position.x + stageWidth / 2 - 30,
            top: 140 - sprite.position.y,
            opacity: selected ? 1 : 0.7,
          },
          animatedStyle,
        ]}
      >
        {sprite.speechBubble && (
          <View
            style={[
              styles.speechBubble,
              sprite.speechBubble.type === 'think' && styles.thoughtBubble,
            ]}
          >
            <Text style={styles.speechBubbleText}>{sprite.speechBubble.text}</Text>
            <View style={styles.bubbleTail} />
            <View style={styles.bubbleTailDot} />
          </View>
        )}
        <Text style={[styles.catEmoji, { transform: [{ rotate: `${sprite.rotation - 90}deg` }] }]}>
          {getCostume(sprite.imageUri).emoji}
        </Text>
      </Animated.View>
    </GestureDetector>
  );
}

export default function PreviewStage({ compact = false }: { compact?: boolean }) {
  const { width: windowWidth } = useWindowDimensions();
  const stageWidth = compact ? windowWidth : 480;
  const dispatch = useDispatch();
  const sprites = useSelector((state: RootState) => state.sprites.sprites);
  const selectedSpriteId = useSelector((state: RootState) => state.sprites.selectedSpriteId);
  const scriptArea = useSelector((state: RootState) => state.blocks.scriptArea);
  const selectedSprite = sprites.find(s => s.id === selectedSpriteId);

  const [isPlaying, setIsPlaying] = useState(false);
  const animationEngineRef = useRef<AnimationEngine | null>(null);
  const collisionDetectorRef = useRef<CollisionDetector | null>(null);

  const [pickerOpen, setPickerOpen] = useState(false);

  const addSpriteWithCostume = (costume: SpriteCostume) => {
    const n = sprites.length;
    const side = n % 2 === 1 ? 1 : -1;
    const sameKind = sprites.filter((s) => s.name.startsWith(costume.name)).length;
    const newSprite: Sprite = {
      id: `sprite-${Date.now()}`,
      name: sameKind === 0 ? costume.name : `${costume.name}${sameKind + 1}`,
      position: { x: side * (120 + Math.floor(n / 2) * 40), y: 0 },
      rotation: 90,
      size: 100,
      visible: true,
      imageUri: costume.id,
      width: 60,
      height: 60,
      scriptChain: [],
      isAnimating: false,
      currentBlockIndex: 0,
    };
    dispatch(addSprite(newSprite));
    dispatch(selectSprite(newSprite.id));
    setPickerOpen(false);
  };

  const [collisionBanner, setCollisionBanner] = useState<string | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showCollisionBanner = (text: string) => {
    setCollisionBanner(text);
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setCollisionBanner(null), 2000);
  };

  const handlePlay = async () => {
    if (isPlaying) {
      animationEngineRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);

    const nameOf = (id: string) => sprites.find((s) => s.id === id)?.name ?? id;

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
      (liveSprites) => collisionDetectorRef.current?.checkCollisions(liveSprites),
    );
    animationEngineRef.current = engine;

    collisionDetectorRef.current = new CollisionDetector((sprite1Id, sprite2Id) => {
      if (!engine.swapPrograms(sprite1Id, sprite2Id)) return;
      showCollisionBanner(`💥 ${nameOf(sprite1Id)} ⇄ ${nameOf(sprite2Id)}: animations swapped`);
    });

    const spritesWithScripts = sprites.map((sprite) => ({
      ...sprite,
      scriptChain: orderScript(scriptArea[sprite.id] || []),
    }));
    collisionDetectorRef.current.prime(spritesWithScripts);

    try {
      await engine.executeAll(spritesWithScripts);
    } catch (error) {
      console.error('Animation error:', error);
    } finally {
      setIsPlaying(false);
    }
  };

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      <View style={styles.stage}>
        <View style={styles.canvas}>
          {sprites.map((sprite) => (
            <DraggableStageSprite
              key={sprite.id}
              sprite={sprite}
              selected={selectedSpriteId === sprite.id}
              stageWidth={stageWidth}
              onPositionChange={(id, position) => {
                dispatch(updateSpritePosition({ id, position }));
              }}
            />
          ))}
          {collisionBanner && (
            <View style={[styles.collisionBanner, { pointerEvents: 'none' }]}>
              <Text style={styles.collisionBannerText}>{collisionBanner}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.spriteInfo}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Sprite</Text>
          <View style={styles.valueBox}>
            <Text style={styles.value}>{selectedSprite?.name || 'Sprite1'}</Text>
          </View>

          <Text style={styles.label}>x</Text>
          <View style={styles.smallValueBox}>
            <Text style={styles.value}>{selectedSprite?.position.x || 0}</Text>
          </View>

          <Text style={styles.label}>y</Text>
          <View style={styles.smallValueBox}>
            <Text style={styles.value}>{selectedSprite?.position.y || 0}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Size</Text>
          <View style={styles.smallValueBox}>
            <Text style={styles.value}>{selectedSprite?.size || 100}</Text>
          </View>

          <Text style={styles.label}>Direction</Text>
          <View style={styles.smallValueBox}>
            <Text style={styles.value}>{selectedSprite?.rotation || 90}</Text>
          </View>
        </View>

        {selectedSprite && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Character</Text>
            {SPRITE_COSTUMES.map((costume) => {
              const active = getCostume(selectedSprite.imageUri).id === costume.id;
              return (
                <TouchableOpacity
                  key={costume.id}
                  accessibilityLabel={`Change to ${costume.name}`}
                  style={[styles.costumeChip, active && styles.costumeChipActive]}
                  onPress={() => {
                    const previous = getCostume(selectedSprite.imageUri);
                    dispatch(updateSpriteProperty({ id: selectedSprite.id, key: 'imageUri', value: costume.id }));
                    if (previous.id !== costume.id && selectedSprite.name.startsWith(previous.name)) {
                      const suffix = selectedSprite.name.slice(previous.name.length);
                      dispatch(updateSpriteProperty({ id: selectedSprite.id, key: 'name', value: costume.name + suffix }));
                    }
                  }}
                >
                  <Text style={styles.costumeChipEmoji}>{costume.emoji}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {pickerOpen && (
        <View style={styles.picker}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>Choose a sprite</Text>
            <TouchableOpacity onPress={() => setPickerOpen(false)}>
              <Text style={styles.pickerClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.pickerGrid}>
            {SPRITE_COSTUMES.map((costume) => (
              <TouchableOpacity
                key={costume.id}
                accessibilityLabel={`Add ${costume.name}`}
                style={styles.pickerOption}
                onPress={() => addSpriteWithCostume(costume)}
              >
                <Text style={styles.pickerEmoji}>{costume.emoji}</Text>
                <Text style={styles.pickerName}>{costume.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <ScrollView horizontal style={styles.spriteList} showsHorizontalScrollIndicator={false}>
        {sprites.map((sprite) => (
          <TouchableOpacity
            key={sprite.id}
            style={styles.spriteCard}
            onPress={() => dispatch(selectSprite(sprite.id))}
          >
            <View style={[
              styles.spriteThumb,
              selectedSpriteId === sprite.id && styles.selectedSpriteThumb
            ]}>
              <Text style={styles.thumbEmoji}>{getCostume(sprite.imageUri).emoji}</Text>
            </View>
            <Text style={styles.spriteName}>{sprite.name}</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.spriteCard}
          onPress={() => setPickerOpen((open) => !open)}
        >
          <View style={[styles.spriteThumb, styles.addSpriteThumb]}>
            <Text style={styles.addIcon}>+</Text>
          </View>
          <Text style={styles.spriteName}>Add</Text>
        </TouchableOpacity>
      </ScrollView>

      <TouchableOpacity style={[styles.playButton, isPlaying && styles.stopButton]} onPress={handlePlay}>
        <Text style={styles.playIcon}>{isPlaying ? '⏹' : '▶'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 480,
    backgroundColor: '#fff',
    borderLeftWidth: 1,
    borderLeftColor: '#DDD',
  },
  compactContainer: {
    width: '100%',
    borderLeftWidth: 0,
    borderTopWidth: 1,
  },
  stage: {
    height: 360,
    backgroundColor: '#fff',
    padding: 10,
  },
  canvas: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  costumeChip: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#DDD',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  costumeChipActive: {
    borderColor: '#4C97FF',
    backgroundColor: '#E8F1FF',
  },
  costumeChipEmoji: {
    fontSize: 20,
  },
  picker: {
    marginHorizontal: 12,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4C97FF',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  pickerTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#575E75',
  },
  pickerClose: {
    fontSize: 14,
    color: '#9CA3AF',
    paddingHorizontal: 4,
  },
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  pickerOption: {
    width: 76,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#DDD',
    backgroundColor: '#E8F1FF',
  },
  pickerEmoji: {
    fontSize: 34,
  },
  pickerName: {
    fontSize: 11,
    color: '#575E75',
    marginTop: 2,
  },
  collisionBanner: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    backgroundColor: '#FF6B3D',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 20,
  },
  collisionBannerText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  sprite: {
    position: 'absolute',
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
  },
  catEmoji: {
    fontSize: 50,
  },
  speechBubble: {
    position: 'absolute',
    left: 42,
    bottom: 50,
    maxWidth: 180,
    minWidth: 60,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#575E75',
    borderRadius: 14,
    zIndex: 5,
    elevation: 5,
  },
  thoughtBubble: {
    borderRadius: 20,
  },
  speechBubbleText: {
    color: '#333',
    fontSize: 13,
  },
  bubbleTail: {
    position: 'absolute',
    width: 9,
    height: 9,
    left: 10,
    bottom: -7,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#575E75',
    borderRadius: 5,
  },
  bubbleTailDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    left: 3,
    bottom: -13,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#575E75',
    borderRadius: 3,
  },
  spriteInfo: {
    padding: 12,
    backgroundColor: '#F9F9F9',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E5E5',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: '#575E75',
    marginRight: 8,
  },
  valueBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginRight: 12,
    minWidth: 80,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  smallValueBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 12,
    minWidth: 50,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  value: {
    fontSize: 12,
    color: '#575E75',
    textAlign: 'center',
  },
  spriteList: {
    padding: 12,
    flexDirection: 'row',
  },
  spriteCard: {
    alignItems: 'center',
    marginRight: 12,
  },
  spriteThumb: {
    width: 60,
    height: 60,
    backgroundColor: '#E8F1FF',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DDD',
  },
  selectedSpriteThumb: {
    borderColor: '#4C97FF',
    borderWidth: 3,
  },
  addSpriteThumb: {
    backgroundColor: '#F3F4F6',
    borderColor: '#9CA3AF',
    borderStyle: 'dashed',
  },
  addIcon: {
    fontSize: 30,
    color: '#6B7280',
  },
  thumbEmoji: {
    fontSize: 40,
  },
  spriteName: {
    fontSize: 11,
    color: '#575E75',
    marginTop: 4,
  },
  playButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#00C853',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  playIcon: {
    color: '#fff',
    fontSize: 20,
    marginLeft: 3,
  },
  stopButton: {
    backgroundColor: '#FF5252',
  },
});
