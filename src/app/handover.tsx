import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, BackHandler, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenBackground } from '../components/ScreenBackground';
import { useGame } from '../context/GameContext';
import { revealStyles as styles } from '../styles/revealStyles';

export default function HandoverScreen() {
  const { round, currentPlayerIndex, resetRound } = useGame();

  // Never allow Android hardware back button to return to a previous player's card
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

  const currentPlayer = round.assignments[currentPlayerIndex];
  const totalPlayers = round.assignments.length;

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

  const handleReady = () => {
    router.replace('/reveal');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenBackground variant="private" />
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View style={styles.progressPill}>
            <Text style={styles.progressText}>
              Player {currentPlayerIndex + 1} of {totalPlayers}
            </Text>
          </View>
          <Pressable onPress={handleQuit}>
            <Text style={styles.quitText}>End round</Text>
          </Pressable>
        </View>

        <View style={styles.centerContent}>
          <View style={styles.handoverCard}>
            <View style={styles.handoverSeal}>
              <Text style={styles.handoverSealText}>NEXT UP</Text>
            </View>
            <Text style={styles.handoverLabel}>Pass the phone to</Text>
            <Text style={styles.handoverName}>{currentPlayer.playerName}</Text>
            <View style={styles.privacyBox}>
              <Text style={styles.privacyText}>
                Careful — the person next to you is definitely peeking!
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={handleReady}
          accessibilityRole="button"
          accessibilityLabel={`I'm ${currentPlayer.playerName}. Show my card.`}
        >
          <Text style={styles.primaryButtonText}>
            I'm {currentPlayer.playerName} — Show Card
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
