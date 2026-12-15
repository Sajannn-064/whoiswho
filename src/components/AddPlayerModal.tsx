import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { modalStyles as styles } from '../styles/modalStyles';
import { colors } from '../styles/theme';

interface AddPlayerModalProps {
  visible: boolean;
  onClose: () => void;
  onAddPlayer: (name: string) => string | null;
}

export function AddPlayerModal({
  visible,
  onClose,
  onAddPlayer,
}: AddPlayerModalProps) {
  const { width } = useWindowDimensions();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [addedCount, setAddedCount] = useState(0);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (visible) {
      setName('');
      setError(null);
      setAddedCount(0);
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  const handleAdd = () => {
    const err = onAddPlayer(name);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setName('');
    setAddedCount((c) => c + 1);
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
            <Text style={styles.title}>Add player</Text>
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

          <Text style={styles.subtitle}>
            {addedCount > 0
              ? `${addedCount} player${addedCount === 1 ? '' : 's'} added this session. Add another or tap Done.`
              : 'Enter a player name to add to this round.'}
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              style={[styles.input, styles.flexInput]}
              placeholder="Player name"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (error) setError(null);
              }}
              onSubmitEditing={handleAdd}
              returnKeyType="done"
              autoCapitalize="words"
              maxLength={30}
            />
            <Pressable
              style={({ pressed }) => [
                styles.addButton,
                pressed && styles.pressed,
              ]}
              onPress={handleAdd}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </Pressable>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
