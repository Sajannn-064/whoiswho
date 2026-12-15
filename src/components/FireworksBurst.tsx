import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useReducedMotion } from '../hooks/useAccessibilityPreferences';

const SPARK_COLORS = [
  '#5D4DE6',
  '#E45E61',
  '#E7A936',
  '#138A72',
  '#F08B63',
  '#4CA9B7',
  '#927AE8',
];

interface SparkConfig {
  angle: number;
  distance: number;
  size: number;
  color: string;
  delay: number;
  originX: number;
  originY: number;
}

/**
 * Pure React Native animated fireworks/sparkles burst overlay.
 * Runs 100% offline with zero external libraries.
 */
export function FireworksBurst() {
  const isReducedMotionEnabled = useReducedMotion();
  const sparks = useMemo<SparkConfig[]>(() => {
    const bursts = [
      { originX: -64, originY: -42, delay: 0 },
      { originX: 64, originY: -30, delay: 110 },
    ];
    const items: SparkConfig[] = [];

    bursts.forEach((burst, bIdx) => {
      const count = 9;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + bIdx * 0.2;
        items.push({
          angle,
          distance: 48 + (i % 3) * 22,
          size: i % 2 === 0 ? 8 : 6,
          color: SPARK_COLORS[(i + bIdx * 2) % SPARK_COLORS.length],
          delay: burst.delay,
          originX: burst.originX,
          originY: burst.originY,
        });
      }
    });

    return items;
  }, []);

  const anims = useRef(sparks.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (isReducedMotionEnabled) return;

    anims.forEach((anim) => anim.setValue(0));
    const animations = anims.map((anim, index) =>
      Animated.sequence([
        Animated.delay(sparks[index].delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 820,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
          isInteraction: false,
        }),
      ])
    );
    Animated.parallel(animations).start();
    return () => {
      animations.forEach((animation) => animation.stop());
    };
  }, [anims, isReducedMotionEnabled, sparks]);

  if (isReducedMotionEnabled) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {sparks.map((spark, index) => {
        const anim = anims[index];
        const translateX = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [
            spark.originX,
            spark.originX + Math.cos(spark.angle) * spark.distance,
          ],
        });
        const translateY = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [
            spark.originY,
            spark.originY + Math.sin(spark.angle) * spark.distance + 18,
          ],
        });
        const opacity = anim.interpolate({
          inputRange: [0, 0.15, 0.75, 1],
          outputRange: [0, 1, 0.9, 0],
        });
        const scale = anim.interpolate({
          inputRange: [0, 0.25, 1],
          outputRange: [0.3, 1.25, 0.2],
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.spark,
              {
                width: spark.size,
                height: spark.size,
                borderRadius: spark.size / 2,
                backgroundColor: spark.color,
                opacity,
                transform: [{ translateX }, { translateY }, { scale }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  spark: {
    position: 'absolute',
  },
});
