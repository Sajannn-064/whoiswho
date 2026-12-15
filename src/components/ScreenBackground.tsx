import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../styles/theme';

type BackgroundVariant = 'setup' | 'private' | 'discussion' | 'reveal';

const accents: Record<
  BackgroundVariant,
  { top: string; left: string; bottom: string }
> = {
  setup: {
    top: 'rgba(89, 72, 214, 0.075)',
    left: 'rgba(230, 166, 103, 0.09)',
    bottom: 'rgba(11, 114, 92, 0.06)',
  },
  private: {
    top: 'rgba(89, 72, 214, 0.09)',
    left: 'rgba(205, 132, 115, 0.075)',
    bottom: 'rgba(57, 57, 112, 0.055)',
  },
  discussion: {
    top: 'rgba(230, 166, 103, 0.12)',
    left: 'rgba(89, 72, 214, 0.065)',
    bottom: 'rgba(11, 114, 92, 0.055)',
  },
  reveal: {
    top: 'rgba(182, 56, 64, 0.085)',
    left: 'rgba(89, 72, 214, 0.07)',
    bottom: 'rgba(230, 166, 103, 0.095)',
  },
};

/**
 * A quiet, game-night backdrop with phase-specific color accents.
 * The static shapes stay behind content and never intercept touches.
 */
export function ScreenBackground({
  variant = 'setup',
}: {
  variant?: BackgroundVariant;
}) {
  const accent = accents[variant];

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={[styles.topGlow, { backgroundColor: accent.top }]} />
      <View style={[styles.leftGlow, { backgroundColor: accent.left }]} />
      <View style={[styles.bottomGlow, { backgroundColor: accent.bottom }]} />
      <View style={styles.orbit} />
      <View style={styles.orbitDot} />
      <View style={styles.spark} />
      <View style={styles.sparkSmall} />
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
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  topGlow: {
    position: 'absolute',
    top: -135,
    right: -100,
    width: 330,
    height: 330,
    borderRadius: 165,
  },
  leftGlow: {
    position: 'absolute',
    top: '39%',
    left: -135,
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  bottomGlow: {
    position: 'absolute',
    bottom: -150,
    right: -75,
    width: 310,
    height: 310,
    borderRadius: 155,
  },
  orbit: {
    position: 'absolute',
    top: 72,
    right: 26,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(89, 72, 214, 0.16)',
  },
  orbitDot: {
    position: 'absolute',
    top: 92,
    right: 52,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(182, 56, 64, 0.22)',
  },
  spark: {
    position: 'absolute',
    top: '29%',
    right: 38,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(230, 166, 103, 0.42)',
  },
  sparkSmall: {
    position: 'absolute',
    bottom: '27%',
    left: 28,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(89, 72, 214, 0.24)',
  },
});
