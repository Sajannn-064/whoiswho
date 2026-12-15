import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  BackHandler,
  Easing,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenBackground } from '../components/ScreenBackground';
import { useGame } from '../context/GameContext';
import {
  useReducedMotion,
  useScreenReaderEnabled,
} from '../hooks/useAccessibilityPreferences';
import { revealStyles as styles } from '../styles/revealStyles';

const HOLD_DURATION_MS = 400;

export default function RevealScreen() {
  const isReducedMotionEnabled = useReducedMotion();
  const isScreenReaderEnabled = useScreenReaderEnabled();
  const {
    round,
    currentPlayerIndex,
    showImposterCategory,
    advancePlayer,
    resetRound,
  } = useGame();
  const { height } = useWindowDimensions();
  const [hasViewed, setHasViewed] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  // 0 = covered, 1 = flipped open
  const flipAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Never allow Android hardware back button to reveal a previous card
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!round) {
      router.replace('/');
    }
  }, [round]);

  // Reset card state whenever the active player changes
  useEffect(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHasViewed(false);
    setIsHolding(false);
    setIsRevealed(false);
    flipAnim.setValue(0);
    scaleAnim.setValue(1);
  }, [currentPlayerIndex, flipAnim, scaleAnim]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  if (!round) return null;

  const currentPlayer = round.assignments[currentPlayerIndex];
  const totalPlayers = round.assignments.length;
  const isLastPlayer = currentPlayerIndex === totalPlayers - 1;
  const cardHeight = Math.min(340, Math.max(240, height * 0.39));

  const handlePressIn = () => {
    if (isScreenReaderEnabled) return;
    setIsHolding(true);
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
    }

    if (!isReducedMotionEnabled) {
      Animated.spring(scaleAnim, {
        toValue: 0.985,
        friction: 8,
        tension: 140,
        useNativeDriver: true,
      }).start();
    }

    holdTimerRef.current = setTimeout(() => {
      setIsRevealed(true);
      setHasViewed(true);
      if (isReducedMotionEnabled) {
        flipAnim.setValue(1);
        scaleAnim.setValue(1);
      } else {
        Animated.parallel([
          Animated.timing(flipAnim, {
            toValue: 1,
            duration: 260,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 220,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]).start();
      }
    }, HOLD_DURATION_MS);
  };

  const handlePressOut = () => {
    if (isScreenReaderEnabled) return;
    setIsHolding(false);
    setIsRevealed(false);
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    if (isReducedMotionEnabled) {
      flipAnim.setValue(0);
      scaleAnim.setValue(1);
    } else {
      Animated.parallel([
        Animated.timing(flipAnim, {
          toValue: 0,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handleAccessibilityPress = () => {
    if (!isScreenReaderEnabled) return;

    const reveal = !isRevealed;
    setIsRevealed(reveal);
    if (reveal) setHasViewed(true);

    if (isReducedMotionEnabled) {
      flipAnim.stopAnimation();
      scaleAnim.stopAnimation();
      flipAnim.setValue(reveal ? 1 : 0);
      scaleAnim.setValue(1);
      return;
    }

    Animated.parallel([
      Animated.timing(flipAnim, {
        toValue: reveal ? 1 : 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleNext = () => {
    if (!hasViewed) return;

    // Reset card immediately before transitioning
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHasViewed(false);
    setIsHolding(false);
    setIsRevealed(false);
    flipAnim.setValue(0);
    scaleAnim.setValue(1);

    const hasMore = advancePlayer();
    if (hasMore) {
      router.replace('/handover');
    } else {
      router.replace('/discussion');
    }
  };

  const handleQuit = () => {
    Alert.alert('End round?', 'This will return everyone to the Home screen.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End round',
        style: 'destructive',
        onPress: () => {
          resetRound();
          router.replace('/');
        },
      },
    ]);
  };

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  const frontOpacity = flipAnim.interpolate({
    inputRange: [0, 0.49, 0.5, 1],
    outputRange: [1, 1, 0, 0],
  });

  const backOpacity = flipAnim.interpolate({
    inputRange: [0, 0.49, 0.5, 1],
    outputRange: [0, 0, 1, 1],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenBackground variant="private" />
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View style={styles.progressPill}>
            <Text
              style={styles.progressText}
              accessibilityRole="progressbar"
              accessibilityLabel={`Player ${currentPlayerIndex + 1} of ${totalPlayers}`}
              accessibilityValue={{
                min: 1,
                max: totalPlayers,
                now: currentPlayerIndex + 1,
              }}
            >
              Player {currentPlayerIndex + 1} of {totalPlayers}
            </Text>
          </View>
          <Pressable onPress={handleQuit}>
            <Text style={styles.quitText}>End round</Text>
          </Pressable>
        </View>

        <View style={styles.centerContent}>
          <View style={styles.playerHeader}>
            <Text style={styles.playerHeaderLabel}>Your turn</Text>
            <Text style={styles.playerHeaderName}>
              {currentPlayer.playerName}
            </Text>
          </View>

          <View style={[styles.cardSlot, { height: cardHeight }]}>
            <Pressable
              style={styles.cardTouchable}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              onPress={handleAccessibilityPress}
              accessibilityRole="button"
              accessibilityLabel={
                isScreenReaderEnabled
                  ? isRevealed
                    ? currentPlayer.isImposter
                      ? `Card revealed. You are the imposter.${currentPlayer.cardWord ? ` Your hint is ${currentPlayer.cardWord}.` : ''}${showImposterCategory ? ` Category: ${round.category}.` : ''}`
                      : `Card revealed. Your word is ${currentPlayer.cardWord}.`
                    : `Reveal ${currentPlayer.playerName}'s card.`
                  : `Hold to reveal ${currentPlayer.playerName}'s card`
              }
              accessibilityHint={
                isScreenReaderEnabled
                  ? isRevealed
                    ? 'Double tap to hide your card'
                    : 'Double tap to reveal your card, then double tap again to hide it'
                  : 'Keep holding to show the secret card, then release to hide it'
              }
              accessibilityState={{ expanded: isRevealed }}
            >
              {/* Front (Covered) */}
              <Animated.View
                style={[
                  styles.cardFace,
                  styles.cardCovered,
                  {
                    opacity: frontOpacity,
                    transform: [
                      { perspective: 1200 },
                      { scale: scaleAnim },
                      { rotateY: frontRotate },
                    ],
                  },
                ]}
                aria-hidden={isRevealed}
                accessibilityElementsHidden={isRevealed}
                importantForAccessibility={
                  isRevealed ? 'no-hide-descendants' : 'auto'
                }
              >
                <View style={styles.cardInnerFrame} />
                <View style={styles.coverIconCircle}>
                  <Text style={styles.coverIconText}>?</Text>
                </View>
                <Text style={styles.coverEyebrow}>SECRET CARD</Text>
                <Text style={styles.coverTitle}>
                  {isScreenReaderEnabled ? 'Tap to reveal' : 'Hold to reveal'}
                </Text>
                <Text style={styles.coverSubtitle}>
                  {isScreenReaderEnabled
                    ? 'Tap again to hide'
                    : 'Release anytime to hide'}
                </Text>
              </Animated.View>

              {/* Back (Revealed while held) */}
              <Animated.View
                style={[
                  styles.cardFace,
                  currentPlayer.isImposter
                    ? styles.cardRevealedImposter
                    : styles.cardRevealedNormal,
                  {
                    opacity: backOpacity,
                    transform: [
                      { perspective: 1200 },
                      { scale: scaleAnim },
                      { rotateY: backRotate },
                    ],
                  },
                ]}
                aria-hidden={!isRevealed}
                accessibilityElementsHidden={!isRevealed}
                importantForAccessibility={
                  isRevealed ? 'auto' : 'no-hide-descendants'
                }
              >
                {currentPlayer.isImposter ? (
                  <>
                    <Text style={styles.revealEyebrow}>YOUR ROLE</Text>
                    <Text
                      style={styles.imposterTitle}
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                    >
                      You are the imposter
                    </Text>
                    {currentPlayer.cardWord ? (
                      <Text style={styles.imposterHint}>
                        Hint: {currentPlayer.cardWord}
                      </Text>
                    ) : null}
                    {showImposterCategory ? (
                      <View style={styles.imposterCategoryPill}>
                        <Text style={styles.imposterCategoryText}>
                          Category: {round.category}
                        </Text>
                      </View>
                    ) : null}
                  </>
                ) : (
                  <>
                    <Text style={styles.revealEyebrow}>YOUR WORD</Text>
                    <Text
                      style={styles.secretWord}
                      adjustsFontSizeToFit
                      minimumFontScale={0.6}
                      numberOfLines={2}
                    >
                    {currentPlayer.cardWord}
                    </Text>
                  </>
                )}
              </Animated.View>
            </Pressable>
          </View>

          <Text style={styles.statusHint} accessibilityLiveRegion="polite">
            {isRevealed
              ? isScreenReaderEnabled
                ? 'Tap the card again to hide your card'
                : 'Release to hide your card'
              : isHolding
                ? 'Keep holding...'
                : hasViewed
                  ? isScreenReaderEnabled
                    ? 'Tap the card to double-check, or pass the phone'
                    : 'You can hold again to double-check, or pass the phone'
                  : isScreenReaderEnabled
                    ? 'Tap the card to view it'
                    : 'Press and hold the card to view it'}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            !hasViewed && styles.primaryButtonDisabled,
            pressed && hasViewed && styles.primaryButtonPressed,
          ]}
          onPress={handleNext}
          disabled={!hasViewed}
        >
          <Text
            style={[
              styles.primaryButtonText,
              !hasViewed && styles.primaryButtonTextDisabled,
            ]}
          >
            {isLastPlayer ? 'Start Discussion' : 'Next player'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
