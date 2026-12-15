import React, {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Player } from '../logic/players';
import { colors, shadows } from '../styles/theme';

const ROW_GAP = 8;
const ROW_HEIGHT = 54;
const ROW_STEP = ROW_HEIGHT + ROW_GAP;

interface DraggablePlayerListProps {
  players: Player[];
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemove: (id: string) => void;
  onDragStateChange: (isDragging: boolean) => void;
}

interface DraggableRowProps {
  player: Player;
  index: number;
  totalCount: number;
  dragSourceIndex: number | null;
  hoverIndex: number | null;
  onStartDrag: (index: number) => void;
  onHoverChange: (hoverIdx: number) => void;
  onEndDrag: (fromIndex: number, toIndex: number) => void;
  onRemove: (id: string) => void;
}

const DraggableRow = memo(function DraggableRow({
  player,
  index,
  totalCount,
  dragSourceIndex,
  hoverIndex,
  onStartDrag,
  onHoverChange,
  onEndDrag,
  onRemove,
}: DraggableRowProps) {
  const isThisDragging = dragSourceIndex === index;

  const dragY = useRef(new Animated.Value(0)).current;
  const shiftY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  const indexRef = useRef(index);
  indexRef.current = index;
  const totalRef = useRef(totalCount);
  totalRef.current = totalCount;
  const lastHoverRef = useRef(index);

  const onStartDragRef = useRef(onStartDrag);
  onStartDragRef.current = onStartDrag;
  const onHoverChangeRef = useRef(onHoverChange);
  onHoverChangeRef.current = onHoverChange;
  const onEndDragRef = useRef(onEndDrag);
  onEndDragRef.current = onEndDrag;

  // Reset transforms synchronously with the committed reorder so there is no snap
  useLayoutEffect(() => {
    if (dragSourceIndex === null) {
      dragY.setValue(0);
      shiftY.setValue(0);
      scale.setValue(1);
    }
  }, [dragSourceIndex, index, dragY, shiftY, scale]);

  // Smoothly slide non-dragged rows out of the way while another row is dragged
  useEffect(() => {
    if (dragSourceIndex === null || hoverIndex === null) {
      return;
    }
    if (dragSourceIndex === index) {
      return;
    }

    let targetShift = 0;
    if (dragSourceIndex < hoverIndex) {
      // Dragging downward: rows between (source, hover] shift up by 1 slot
      if (index > dragSourceIndex && index <= hoverIndex) {
        targetShift = -ROW_STEP;
      }
    } else if (dragSourceIndex > hoverIndex) {
      // Dragging upward: rows between [hover, source) shift down by 1 slot
      if (index >= hoverIndex && index < dragSourceIndex) {
        targetShift = ROW_STEP;
      }
    }

    Animated.timing(shiftY, {
      toValue: targetShift,
      duration: 110,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [dragSourceIndex, hoverIndex, index, shiftY]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => totalRef.current > 1,
        onMoveShouldSetPanResponder: () => totalRef.current > 1,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          const startIdx = indexRef.current;
          lastHoverRef.current = startIdx;
          dragY.setValue(0);
          onStartDragRef.current(startIdx);
          Animated.spring(scale, {
            toValue: 1.03,
            friction: 8,
            tension: 140,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderMove: (_, gestureState) => {
          const startIdx = indexRef.current;
          const minDy = -startIdx * ROW_STEP;
          const maxDy = (totalRef.current - 1 - startIdx) * ROW_STEP;
          const clampedDy = Math.max(minDy, Math.min(maxDy, gestureState.dy));

          dragY.setValue(clampedDy);

          const nextHover = Math.max(
            0,
            Math.min(
              totalRef.current - 1,
              Math.round(startIdx + clampedDy / ROW_STEP)
            )
          );
          if (nextHover !== lastHoverRef.current) {
            lastHoverRef.current = nextHover;
            onHoverChangeRef.current(nextHover);
          }
        },
        onPanResponderRelease: () => {
          const startIdx = indexRef.current;
          const targetIdx = lastHoverRef.current;
          const targetOffset = (targetIdx - startIdx) * ROW_STEP;

          Animated.parallel([
            Animated.timing(dragY, {
              toValue: targetOffset,
              duration: 90,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 1,
              duration: 90,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
          ]).start(() => {
            onEndDragRef.current(startIdx, targetIdx);
          });
        },
        onPanResponderTerminate: () => {
          const startIdx = indexRef.current;
          dragY.setValue(0);
          scale.setValue(1);
          onEndDragRef.current(startIdx, startIdx);
        },
      }),
    [dragY, scale]
  );

  const translateY = isThisDragging ? dragY : shiftY;

  return (
    <Animated.View
      style={[
        styles.row,
        isThisDragging && styles.rowActive,
        {
          transform: [{ translateY }, { scale }],
          zIndex: isThisDragging ? 50 : 1,
        },
      ]}
    >
      {/* YouTube-style horizontal lines drag handle */}
      <View
        style={styles.dragHandle}
        {...panResponder.panHandlers}
        accessibilityLabel={`Hold and drag ${player.name} to reorder`}
      >
        <View
          style={[styles.handleBar, isThisDragging && styles.handleBarActive]}
        />
        <View
          style={[styles.handleBar, isThisDragging && styles.handleBarActive]}
        />
        <View
          style={[styles.handleBar, isThisDragging && styles.handleBarActive]}
        />
      </View>

      <View style={styles.playerInfo}>
        <View style={styles.playerIndex}>
          <Text style={styles.playerIndexText}>{index + 1}</Text>
        </View>
        <Text style={styles.playerName} numberOfLines={1}>
          {player.name}
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.removeButton,
          pressed && styles.removePressed,
        ]}
        onPress={() => onRemove(player.id)}
        accessibilityLabel={`Remove ${player.name}`}
      >
        <Text style={styles.removeButtonText}>✕</Text>
      </Pressable>
    </Animated.View>
  );
});

export function DraggablePlayerList({
  players,
  onReorder,
  onRemove,
  onDragStateChange,
}: DraggablePlayerListProps) {
  const [dragSourceIndex, setDragSourceIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const handleStartDrag = (idx: number) => {
    setDragSourceIndex(idx);
    setHoverIndex(idx);
    onDragStateChange(true);
  };

  const handleHoverChange = (idx: number) => {
    setHoverIndex(idx);
  };

  const handleEndDrag = (fromIdx: number, toIdx: number) => {
    setDragSourceIndex(null);
    setHoverIndex(null);
    onDragStateChange(false);
    if (fromIdx !== toIdx) {
      onReorder(fromIdx, toIdx);
    }
  };

  return (
    <View style={styles.list}>
      {players.map((player, index) => (
        <DraggableRow
          key={player.id}
          player={player}
          index={index}
          totalCount={players.length}
          dragSourceIndex={dragSourceIndex}
          hoverIndex={hoverIndex}
          onStartDrag={handleStartDrag}
          onHoverChange={handleHoverChange}
          onEndDrag={handleEndDrag}
          onRemove={onRemove}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: ROW_GAP,
  },
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingRight: 12,
    paddingLeft: 6,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  rowActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    ...shadows.card,
  },
  dragHandle: {
    width: 36,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  handleBar: {
    width: 18,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: colors.textSecondary,
  },
  handleBarActive: {
    backgroundColor: colors.primary,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  playerIndex: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerIndexText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  playerName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    flexShrink: 1,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removePressed: {
    opacity: 0.75,
  },
  removeButtonText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '800',
  },
});
