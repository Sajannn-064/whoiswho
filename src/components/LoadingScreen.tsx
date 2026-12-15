import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '../styles/theme';

export function LoadingScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.topOrb} />
      <View style={styles.sideOrb} />

      <View style={styles.content}>
        <Image
          source={require('../../assets/splash-icon.png')}
          style={styles.logo}
          resizeMode="contain"
          accessible={false}
        />

        <View style={styles.eyebrow}>
          <View style={styles.eyebrowDot} />
          <Text style={styles.eyebrowText}>OFFLINE PARTY GAME</Text>
        </View>

        <Text style={styles.brand}>WhoisWho</Text>
        <Text style={styles.title}>Who is the Imposter?</Text>
        <Text style={styles.subtitle}>Pass the phone. Find the faker.</Text>

        <View
          style={styles.loadingRow}
          accessibilityRole="progressbar"
          accessibilityLabel="Getting the party ready"
        >
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.loadingText}>Getting the party ready</Text>
        </View>
      </View>

      <Text style={styles.footer}>MADE FOR GAME NIGHT</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.background,
    paddingHorizontal: 28,
    paddingVertical: 36,
  },
  topOrb: {
    position: 'absolute',
    top: -118,
    right: -88,
    width: 290,
    height: 290,
    borderRadius: 145,
    backgroundColor: 'rgba(111, 92, 238, 0.09)',
  },
  sideOrb: {
    position: 'absolute',
    bottom: '13%',
    left: -104,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(245, 180, 119, 0.11)',
  },
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
  },
  logo: {
    width: 232,
    height: 232,
    marginBottom: 8,
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: 'rgba(255, 253, 249, 0.82)',
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    marginRight: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  eyebrowText: {
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.15,
  },
  brand: {
    marginTop: 21,
    color: colors.textPrimary,
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -1.2,
  },
  title: {
    marginTop: 8,
    color: colors.primaryDark,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 36,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 253, 249, 0.86)',
  },
  loadingText: {
    marginLeft: 10,
    color: colors.textBody,
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: 26,
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
});
