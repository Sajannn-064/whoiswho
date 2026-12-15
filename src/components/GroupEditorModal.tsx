import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  UIManager,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  addGroupMember,
  moveGroupMember,
  PlayerGroup,
  removeGroupMember,
  validateGroupName,
} from '../logic/groups';
import { modalStyles as styles } from '../styles/modalStyles';
import { colors } from '../styles/theme';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface GroupEditorModalProps {
  visible: boolean;
  editingGroup: PlayerGroup | null;
  existingGroups: PlayerGroup[];
  onClose: () => void;
  onSave: (group: PlayerGroup) => void;
  onDelete: (groupId: string) => void;
}

export function GroupEditorModal({
  visible,
  editingGroup,
  existingGroups,
  onClose,
  onSave,
  onDelete,
}: GroupEditorModalProps) {
  const { width, height } = useWindowDimensions();
  const [groupName, setGroupName] = useState('');
  const [memberInput, setMemberInput] = useState('');
  const [memberNames, setMemberNames] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setGroupName(editingGroup ? editingGroup.name : '');
      setMemberNames(editingGroup ? [...editingGroup.playerNames] : []);
      setMemberInput('');
      setError(null);
    }
  }, [visible, editingGroup]);

  const handleAddMember = () => {
    const result = addGroupMember(memberNames, memberInput);
    if (result.error) {
      setError(result.error);
      return;
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMemberNames(result.names);
    setMemberInput('');
    setError(null);
  };

  const handleMoveMember = (index: number, direction: 'up' | 'down') => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMemberNames((prev) => moveGroupMember(prev, index, direction));
  };

  const handleRemoveMember = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMemberNames((prev) => removeGroupMember(prev, index));
  };

  const handleSave = () => {
    const nameErr = validateGroupName(
      groupName,
      existingGroups,
      editingGroup?.id
    );
    if (nameErr) {
      setError(nameErr);
      return;
    }
    if (memberNames.length < 1) {
      setError('Add at least 1 player to save this group.');
      return;
    }

    const group: PlayerGroup = {
      id:
        editingGroup?.id ??
        `grp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: groupName.trim(),
      playerNames: memberNames,
    };
    onSave(group);
    onClose();
  };

  const cardWidth = Math.min(460, width - 32);
  const listMaxHeight = Math.max(150, height * 0.32);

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
        <View
          style={[
            styles.card,
            { width: cardWidth, maxHeight: height * 0.86 },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.title}>
              {editingGroup ? 'Edit permanent group' : 'New permanent group'}
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Group name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Hostel Squad"
            placeholderTextColor={colors.textSecondary}
            value={groupName}
            onChangeText={(text) => {
              setGroupName(text);
              if (error) setError(null);
            }}
            maxLength={30}
          />

          <Text style={styles.label}>
            Members ({memberNames.length}) — slide ↑ ↓ to reorder
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, styles.flexInput]}
              placeholder="Add member name"
              placeholderTextColor={colors.textSecondary}
              value={memberInput}
              onChangeText={(text) => {
                setMemberInput(text);
                if (error) setError(null);
              }}
              onSubmitEditing={handleAddMember}
              returnKeyType="done"
              autoCapitalize="words"
              maxLength={30}
            />
            <Pressable
              style={({ pressed }) => [
                styles.addButton,
                pressed && styles.pressed,
              ]}
              onPress={handleAddMember}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </Pressable>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <ScrollView
            style={[styles.memberScroll, { maxHeight: listMaxHeight }]}
            contentContainerStyle={styles.memberList}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {memberNames.length === 0 ? (
              <Text style={styles.emptyText}>
                No members yet. Add players above.
              </Text>
            ) : (
              memberNames.map((name, index) => (
                <View key={`${name}-${index}`} style={styles.memberRow}>
                  <View style={styles.memberInfo}>
                    <View style={styles.memberIndex}>
                      <Text style={styles.memberIndexText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.memberName}>{name}</Text>
                  </View>

                  <View style={styles.rowActions}>
                    <Pressable
                      style={[
                        styles.moveButton,
                        index === 0 && styles.moveButtonDisabled,
                      ]}
                      onPress={() => handleMoveMember(index, 'up')}
                      disabled={index === 0}
                    >
                      <Text style={styles.moveButtonText}>↑</Text>
                    </Pressable>
                    <Pressable
                      style={[
                        styles.moveButton,
                        index === memberNames.length - 1 &&
                          styles.moveButtonDisabled,
                      ]}
                      onPress={() => handleMoveMember(index, 'down')}
                      disabled={index === memberNames.length - 1}
                    >
                      <Text style={styles.moveButtonText}>↓</Text>
                    </Pressable>
                    <Pressable
                      style={styles.removeButton}
                      onPress={() => handleRemoveMember(index)}
                    >
                      <Text style={styles.removeButtonText}>✕</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          <View style={styles.footerRow}>
            {editingGroup ? (
              <Pressable
                style={({ pressed }) => [
                  styles.deleteButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => {
                  onDelete(editingGroup.id);
                  onClose();
                }}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.pressed,
              ]}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Save group</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
