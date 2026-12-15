import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

const SPARK_COLORS = [
  '#4F46E5',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#EF4444',
  '#06B6D4',
  '#8B5CF6',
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
  const sparks = useMemo<SparkConfig[]>(() => {
    const bursts = [
      { originX: -70, originY: -40, delay: 0 },
      { originX: 75, originY: -20, delay: 140 },
      { originX: 0, originY: -80, delay: 260 },
    ];
    const items: SparkConfig[] = [];

    bursts.forEach((burst, bIdx) => {
      const count = 12;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + bIdx * 0.2;
        items.push({
          angle,
          distance: 55 + (i % 3) * 28,
          size: i % 2 === 0 ? 10 : 7,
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
    const animations = anims.map((anim, index) =>
      Animated.sequence([
        Animated.delay(sparks[index].delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 950,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );
    Animated.parallel(animations).start();
  }, [anims, sparks]);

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
