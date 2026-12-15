import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameProvider } from '../context/GameContext';
import { useReducedMotion } from '../hooks/useAccessibilityPreferences';
import { colors } from '../styles/theme';

export default function RootLayout() {
  const isReducedMotionEnabled = useReducedMotion();

  return (
    <SafeAreaProvider>
      <GameProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            gestureEnabled: false,
            animation: isReducedMotionEnabled ? 'none' : 'fade_from_bottom',
            contentStyle: { backgroundColor: colors.background },
          }}
        />
      </GameProvider>
    </SafeAreaProvider>
  );
}
