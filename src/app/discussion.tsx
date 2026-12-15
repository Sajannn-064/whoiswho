import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, BackHandler, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenBackground } from '../components/ScreenBackground';
import { useGame } from '../context/GameContext';
import { resultStyles as styles } from '../styles/resultStyles';

export default function DiscussionScreen() {
  const { round, resetRound } = useGame();

  // Never allow Android hardware back button to return to a previous card
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!round) {
      router.replace('/');
    }
  }, [round]);

  if (!round) return null;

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

  const handleRevealImposter = () => {
    Alert.alert(
      'Reveal the Imposter?',
      'Make sure everyone is done discussing and ready to see who the imposter is.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Reveal',
          style: 'destructive',
          onPress: () => router.replace('/result'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenBackground variant="discussion" />
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>
              Category: {round.category}
            </Text>
          </View>
          <Pressable onPress={handleQuit}>
            <Text style={styles.quitText}>End round</Text>
          </Pressable>
        </View>

        <View style={styles.centerContent}>
          <View style={styles.discussionCard}>
            <View style={styles.discussionBadge}>
              <Text style={styles.discussionBadgeText}>Discussion Time</Text>
            </View>
            <Text style={styles.discussionTitle}>First clue goes to</Text>
            <Text style={styles.starterName}>{round.startingPlayerName}</Text>
            <Text style={styles.discussionHint}>
              Go around the circle giving one clue about your word. When your
              group is ready, tap below to reveal the imposter!
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.revealImposterButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={handleRevealImposter}
          accessibilityRole="button"
        >
          <Text style={styles.revealImposterButtonText}>
            Reveal the Imposter
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
