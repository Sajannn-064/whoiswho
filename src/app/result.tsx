import { router } from 'expo-router';
import React, { useEffect } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FireworksBurst } from '../components/FireworksBurst';
import { ScreenBackground } from '../components/ScreenBackground';
import { useGame } from '../context/GameContext';
import { ChaosTier, RoundType } from '../logic/round';
import { resultStyles as styles } from '../styles/resultStyles';

function getRoundTypeLabel(
  roundType: RoundType,
  chaosTier: ChaosTier
): string {
  const typeNames: Record<RoundType, string> = {
    classic: 'Classic',
    only_one_real: 'Only One Non-Imposter',
    all_imposters: 'All Imposters',
  };

  if (chaosTier === 'extreme_pro') {
    return `💀 Extreme Pro — ${typeNames[roundType]}`;
  }
  if (chaosTier === 'extreme') {
    return `🔥 Extreme Chaos — ${typeNames[roundType]}`;
  }
  if (chaosTier === 'lite') {
    return `😈 Chaos Lite — ${typeNames[roundType]}`;
  }
  return `Normal Mode — ${typeNames[roundType]}`;
}

export default function ResultScreen() {
  const { round, startRound, resetRound } = useGame();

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

  const imposters = round.assignments.filter((a) => a.isImposter);
  const isAnyChaos = round.chaosTier !== 'off';
  const modeLabel = getRoundTypeLabel(round.roundType, round.chaosTier);

  const handlePlayAgain = () => {
    startRound();
    router.replace('/handover');
  };

  const handleHome = () => {
    resetRound();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenBackground variant="reveal" />
      <FireworksBurst />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={
            isAnyChaos
              ? styles.modeBannerChaos
              : styles.modeBannerNormal
          }
        >
          <Text
            style={
              isAnyChaos
                ? styles.modeBannerChaosText
                : styles.modeBannerNormalText
            }
          >
            {modeLabel}
          </Text>
        </View>

        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle}>
            {imposters.length === 1
              ? 'The Imposter Revealed!'
              : 'The Imposters Revealed!'}
          </Text>
          <Text style={styles.resultSubtitle}>
            Category: {round.category}
          </Text>
        </View>

        <View style={styles.realWordCard}>
          <Text style={styles.realWordLabel}>Real word</Text>
          <Text style={styles.realWordValue}>
            {round.realWord ?? 'None (All Imposters!)'}
          </Text>
        </View>

        <View style={styles.impostersCard}>
          <Text style={styles.sectionTitle}>
            Imposters ({imposters.length})
          </Text>
          {imposters.map((imp) => (
            <View key={imp.playerId} style={styles.imposterRow}>
              <Text style={styles.imposterName}>{imp.playerName}</Text>
              <View style={styles.imposterHintBadge}>
                <Text style={styles.imposterHintText}>
                  {imp.cardWord
                    ? round.roundType === 'all_imposters'
                      ? `Word: ${imp.cardWord}`
                      : `Hint: ${imp.cardWord}`
                    : 'No hint'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footerButtons}>
        <Pressable
          style={({ pressed }) => [
            styles.homeButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={handleHome}
        >
          <Text style={styles.homeButtonText}>Home</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.playAgainButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={handlePlayAgain}
        >
          <Text style={styles.playAgainButtonText}>Play again</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
