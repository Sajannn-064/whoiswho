import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { modalStyles as styles } from '../styles/modalStyles';
import { colors } from '../styles/theme';

interface SettingsModalProps {
  visible: boolean;
  adultUnlocked: boolean;
  onToggleAdult: (enabled: boolean) => void;
  onClose: () => void;
}

const SECRET_CODE = 'random';

export function SettingsModal({
  visible,
  adultUnlocked,
  onToggleAdult,
  onClose,
}: SettingsModalProps) {
  const { width } = useWindowDimensions();
  const [codeInput, setCodeInput] = useState('');
  const [secretRevealed, setSecretRevealed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setCodeInput('');
      setError(null);
      setSecretRevealed(adultUnlocked);
    }
  }, [visible, adultUnlocked]);

  const handleUnlock = () => {
    if (codeInput.trim() === SECRET_CODE) {
      setSecretRevealed(true);
      onToggleAdult(true);
      setCodeInput('');
      setError(null);
    } else {
      setError('Invalid code.');
    }
  };

  const cardWidth = Math.min(440, width - 32);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.card, { width: cardWidth }]}>
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <Pressable
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>Done</Text>
            </Pressable>
          </View>

          <View style={styles.memberRow}>
            <Text style={styles.memberName}>Offline Mode</Text>
            <Text style={styles.closeButtonText}>Active</Text>
          </View>

          <View style={styles.memberRow}>
            <Text style={styles.memberName}>App Version</Text>
            <Text style={styles.closeButtonText}>1.0.0</Text>
          </View>

          {!secretRevealed ? (
            <>
              <Text style={styles.label}>Special access code</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, styles.flexInput]}
                  placeholder="Enter code"
                  placeholderTextColor={colors.textSecondary}
                  value={codeInput}
                  onChangeText={(text) => {
                    setCodeInput(text);
                    if (error) setError(null);
                  }}
                  onSubmitEditing={handleUnlock}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                />
                <Pressable
                  style={({ pressed }) => [
                    styles.addButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleUnlock}
                >
                  <Text style={styles.addButtonText}>Unlock</Text>
                </Pressable>
              </View>
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </>
          ) : (
            <View
              style={[
                styles.memberRow,
                {
                  borderColor: '#FECDD3',
                  backgroundColor: '#FFF1F2',
                  paddingVertical: 10,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.memberName, { color: '#BE123C' }]}>
                  🔥 18+ Category
                </Text>
                <Text style={{ fontSize: 12, color: '#9F1239' }}>
                  Show 18+ category on Home screen
                </Text>
              </View>
              <Switch
                value={adultUnlocked}
                onValueChange={onToggleAdult}
                trackColor={{ false: colors.disabled, true: '#E11D48' }}
                thumbColor={colors.white}
              />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
