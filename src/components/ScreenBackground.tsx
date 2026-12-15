import React from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * Subtle ambient light background with soft decorative shapes.
 * Renders behind screen content without blocking touches.
 */
export function ScreenBackground() {
  return (
    <View style={styles.container} pointerEvents="none">
      <View style={styles.blobTopRight} />
      <View style={styles.blobMidLeft} />
      <View style={styles.blobBottomRight} />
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
    backgroundColor: '#F4F6FB',
    overflow: 'hidden',
  },
  blobTopRight: {
    position: 'absolute',
    top: -90,
    right: -70,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(79, 70, 229, 0.08)',
  },
  blobMidLeft: {
    position: 'absolute',
    top: '36%',
    left: -95,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(14, 165, 233, 0.07)',
  },
  blobBottomRight: {
    position: 'absolute',
    bottom: -80,
    right: -50,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(236, 72, 153, 0.06)',
  },
});
