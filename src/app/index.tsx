import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddPlayerModal } from '../components/AddPlayerModal';
import { DraggablePlayerList } from '../components/DraggablePlayerList';
import { GroupEditorModal } from '../components/GroupEditorModal';
import { ScreenBackground } from '../components/ScreenBackground';
import { SettingsModal } from '../components/SettingsModal';
import { useGame } from '../context/GameContext';
import { useReducedMotion } from '../hooks/useAccessibilityPreferences';
import { PlayerGroup } from '../logic/groups';
import { MIN_PLAYERS } from '../logic/players';
import { ChaosTier } from '../logic/round';
import { Category, PUBLIC_CATEGORIES } from '../logic/settings';
import { homeStyles as styles } from '../styles/homeStyles';
import { colors } from '../styles/theme';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function HomeScreen() {
  const isReducedMotionEnabled = useReducedMotion();
  const {
    players,
    groups,
    selectedGroupId,
    selectedCategories,
    imposterCount,
    showImposterHint,
    showImposterCategory,
    chaosTier,
    adultUnlocked,
    addPlayer,
    removePlayer,
    reorderPlayers,
    selectGroup,
    saveGroup,
    deleteGroup,
    toggleCategory,
    setImposterCount,
    setShowImposterHint,
    setShowImposterCategory,
    setChaosTier,
    setAdultUnlocked,
    startRound,
    isReadyToStart,
  } = useGame();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [groupModalVisible, setGroupModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [editingGroup, setEditingGroup] = useState<PlayerGroup | null>(null);
  const [isDraggingPlayer, setIsDraggingPlayer] = useState(false);

  const visibleCategories: Category[] = adultUnlocked
    ? [...PUBLIC_CATEGORIES, '18+']
    : [...PUBLIC_CATEGORIES];

  const maxImposters = Math.max(1, players.length - 1);
  const isAnyChaos = chaosTier !== 'off';

  const chaosOptions: { id: ChaosTier; title: string; sub: string }[] = [
    {
      id: 'off',
      title: 'Normal',
      sub: 'Classic mode with your custom imposter count',
    },
    {
      id: 'lite',
      title: 'Chaos Lite 😈',
      sub: 'Mixes Classic + Only One Non-Imposter',
    },
    {
      id: 'extreme',
      title: 'Extreme Chaos 🔥',
      sub: 'Mixes Classic + All Imposters',
    },
    {
      id: 'extreme_pro',
      title: 'Extreme Pro 💀',
      sub: 'All 3 modes: Classic + Only One Non-Imposter + All Imposters',
    },
  ];

  const handleRemovePlayer = (id: string) => {
    if (!isReducedMotionEnabled) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    removePlayer(id);
  };

  const handleSelectGroup = (group: PlayerGroup) => {
    if (!isReducedMotionEnabled) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    selectGroup(group);
  };

  const handleOpenNewGroup = () => {
    setEditingGroup(null);
    setGroupModalVisible(true);
  };

  const handleOpenEditGroup = (group: PlayerGroup) => {
    setEditingGroup(group);
    setGroupModalVisible(true);
  };

  const handleStart = () => {
    if (!isReadyToStart) return;
    startRound();
    router.replace('/handover');
  };

  const getStartButtonLabel = () => {
    if (players.length < MIN_PLAYERS) {
      const remaining = MIN_PLAYERS - players.length;
      return `Add ${remaining} more player${remaining === 1 ? '' : 's'}`;
    }
    if (selectedCategories.length === 0) {
      return 'Select at least 1 category';
    }
    return 'Start';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenBackground variant="setup" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={!isDraggingPlayer}
          overScrollMode="never"
          decelerationRate="normal"
          scrollEventThrottle={16}
          removeClippedSubviews={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.headerTopRow}>
              <View style={styles.tagPill}>
                <Text style={styles.tagPillText}>OFFLINE PARTY GAME</Text>
              </View>
              <Pressable
                style={({ pressed }) => [
                  styles.settingsButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={() => setSettingsModalVisible(true)}
                accessibilityRole="button"
              >
                <Text style={styles.settingsButtonText}>⚙️ Settings</Text>
              </Pressable>
            </View>
            <Text style={styles.title}>Who is the Imposter</Text>
            <Text style={styles.subtitle}>
              Pass one phone around. Find who is faking it.
            </Text>
          </View>

          {/* Step 1: Players & Permanent Groups */}
          <View style={styles.stepCard}>
            <View style={styles.stepHeader}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>1</Text>
              </View>
              <Text style={styles.stepTitle}>Players</Text>
              <Text style={styles.stepMeta}>
                {players.length} added (min {MIN_PLAYERS})
              </Text>
            </View>

            {/* Permanent Groups */}
            <View style={styles.groupsHeaderRow}>
              <Text style={styles.groupsLabel}>Saved groups</Text>
              <Pressable
                style={styles.newGroupButton}
                onPress={handleOpenNewGroup}
                accessibilityRole="button"
              >
                <Text style={styles.newGroupLink}>+ New group</Text>
              </Pressable>
            </View>

            {groups.length === 0 ? (
              <Text style={styles.emptyGroupsText}>
                No saved groups yet. Create one to reuse your regular squad!
              </Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.groupsScroll}
              >
                {groups.map((group) => {
                  const isSelected = selectedGroupId === group.id;
                  return (
                    <View
                      key={group.id}
                      style={[
                        styles.groupChipWrap,
                        isSelected && styles.groupChipSelected,
                      ]}
                    >
                      <Pressable
                        style={styles.groupChipLoad}
                        onPress={() => handleSelectGroup(group)}
                      >
                        <Text
                          style={[
                            styles.groupChipText,
                            isSelected && styles.groupChipTextSelected,
                          ]}
                        >
                          {group.name} ({group.playerNames.length})
                        </Text>
                      </Pressable>
                      <Pressable
                        style={styles.groupChipEdit}
                        onPress={() => handleOpenEditGroup(group)}
                      >
                        <Text style={styles.groupChipEditText}>Edit</Text>
                      </Pressable>
                    </View>
                  );
                })}
              </ScrollView>
            )}

            <View style={styles.divider} />

            <Pressable
              style={({ pressed }) => [
                styles.addPlayerTrigger,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => setAddModalVisible(true)}
            >
              <Text style={styles.addPlayerTriggerText}>+ Add player</Text>
            </Pressable>

            {players.length === 0 ? (
              <Text style={styles.emptyText}>
                No players yet. Add at least {MIN_PLAYERS} players or tap a saved
                group above.
              </Text>
            ) : (
              <>
                <Text style={styles.reorderHint}>
                  Hold the ≡ handle to drag names up or down (won't change
                  saved groups)
                </Text>
                <DraggablePlayerList
                  players={players}
                  onReorder={reorderPlayers}
                  onRemove={handleRemovePlayer}
                  onDragStateChange={setIsDraggingPlayer}
                />
              </>
            )}
          </View>

          {/* Step 2: Categories */}
          <View style={styles.stepCard}>
            <View style={styles.stepHeader}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>2</Text>
              </View>
              <Text style={styles.stepTitle}>Categories</Text>
              <Text style={styles.stepMeta}>
                {selectedCategories.length}/{visibleCategories.length} selected
              </Text>
            </View>

            <View style={styles.categoryWrap}>
              {visibleCategories.map((category) => {
                const isSelected = selectedCategories.includes(category);
                const isAdult = category === '18+';
                return (
                  <Pressable
                    key={category}
                    style={({ pressed }) => [
                      styles.categoryChip,
                      isAdult && styles.categoryChipAdult,
                      isSelected &&
                        (isAdult
                          ? styles.categoryChipAdultSelected
                          : styles.categoryChipSelected),
                      pressed && styles.buttonPressed,
                    ]}
                    onPress={() => toggleCategory(category)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected }}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        isAdult && styles.categoryChipAdultText,
                        isSelected && styles.categoryChipTextSelected,
                        isAdult &&
                          isSelected &&
                          styles.categoryChipAdultTextSelected,
                      ]}
                    >
                      {isAdult ? '🔥 18+' : category}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {selectedCategories.length === 0 ? (
              <Text style={styles.errorText}>
                Pick at least 1 category to play.
              </Text>
            ) : null}
          </View>

          {/* Step 3: Imposter */}
          <View style={styles.stepCard}>
            <View style={styles.stepHeader}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>3</Text>
              </View>
              <Text style={styles.stepTitle}>Imposter</Text>
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingTextWrap}>
                <Text style={styles.settingLabel}>Number of imposters</Text>
                <Text style={styles.settingSub}>
                  {isAnyChaos
                    ? 'Chaos mode picks imposter count automatically'
                    : `Up to ${maxImposters} for current players`}
                </Text>
              </View>

              <View style={styles.stepper}>
                <Pressable
                  style={({ pressed }) => [
                    styles.stepperButton,
                    (imposterCount <= 1 || isAnyChaos) &&
                      styles.stepperButtonDisabled,
                    pressed &&
                      imposterCount > 1 &&
                      !isAnyChaos &&
                      styles.buttonPressed,
                  ]}
                  onPress={() => setImposterCount(imposterCount - 1)}
                  disabled={imposterCount <= 1 || isAnyChaos}
                  accessibilityRole="button"
                  accessibilityLabel="Remove one imposter"
                  accessibilityState={{
                    disabled: imposterCount <= 1 || isAnyChaos,
                  }}
                >
                  <Text style={styles.stepperButtonText}>-</Text>
                </Pressable>

                <TextInput
                  style={styles.stepperInput}
                  keyboardType="number-pad"
                  editable={!isAnyChaos}
                  value={isAnyChaos ? '?' : String(imposterCount)}
                  onChangeText={(text) => {
                    if (text === '') return;
                    const parsed = parseInt(text.replace(/[^0-9]/g, ''), 10);
                    if (!Number.isNaN(parsed)) {
                      setImposterCount(parsed);
                    }
                  }}
                  maxLength={2}
                  accessibilityLabel="Number of imposters"
                />

                <Pressable
                  style={({ pressed }) => [
                    styles.stepperButton,
                    (imposterCount >= maxImposters || isAnyChaos) &&
                      styles.stepperButtonDisabled,
                    pressed &&
                      imposterCount < maxImposters &&
                      !isAnyChaos &&
                      styles.buttonPressed,
                  ]}
                  onPress={() => setImposterCount(imposterCount + 1)}
                  disabled={imposterCount >= maxImposters || isAnyChaos}
                  accessibilityRole="button"
                  accessibilityLabel="Add one imposter"
                  accessibilityState={{
                    disabled: imposterCount >= maxImposters || isAnyChaos,
                  }}
                >
                  <Text style={styles.stepperButtonText}>+</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={styles.settingTextWrap}>
                <Text style={styles.settingLabel}>Imposter hint</Text>
                <Text style={styles.settingSub}>
                  {showImposterHint
                    ? 'Imposters see a paired hint word'
                    : 'No hint — imposters play completely blind'}
                </Text>
              </View>
              <Switch
                value={showImposterHint}
                onValueChange={setShowImposterHint}
                trackColor={{ false: colors.disabled, true: colors.primary }}
                thumbColor={colors.white}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={styles.settingTextWrap}>
                <Text style={styles.settingLabel}>Imposter category</Text>
                <Text style={styles.settingSub}>
                  {showImposterCategory
                    ? 'Shows the word category on the imposter card only'
                    : 'Category hidden from everyone'}
                </Text>
              </View>
              <Switch
                value={showImposterCategory}
                onValueChange={setShowImposterCategory}
                trackColor={{ false: colors.disabled, true: colors.primary }}
                thumbColor={colors.white}
              />
            </View>

            <View style={styles.divider} />

            <Text style={styles.settingLabel}>Game mode</Text>
            <View style={styles.chaosGrid}>
              {chaosOptions.map((opt) => {
                const selected = chaosTier === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    style={({ pressed }) => [
                      styles.chaosOption,
                      selected && styles.chaosOptionSelected,
                      pressed && styles.buttonPressed,
                    ]}
                    onPress={() => setChaosTier(opt.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text
                      style={[
                        styles.chaosOptionTitle,
                        selected && styles.chaosOptionTitleSelected,
                      ]}
                    >
                      {opt.title}
                    </Text>
                    <Text style={styles.chaosOptionSub}>{opt.sub}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.startButton,
              !isReadyToStart && styles.startButtonDisabled,
              pressed && isReadyToStart && styles.buttonPressed,
            ]}
            onPress={handleStart}
            disabled={!isReadyToStart}
            accessibilityRole="button"
            accessibilityState={{ disabled: !isReadyToStart }}
          >
            <Text
              style={[
                styles.startButtonText,
                !isReadyToStart && styles.startButtonTextDisabled,
              ]}
            >
              {getStartButtonLabel()}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <AddPlayerModal
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAddPlayer={addPlayer}
      />

      <GroupEditorModal
        visible={groupModalVisible}
        editingGroup={editingGroup}
        existingGroups={groups}
        onClose={() => setGroupModalVisible(false)}
        onSave={saveGroup}
        onDelete={deleteGroup}
      />

      <SettingsModal
        visible={settingsModalVisible}
        adultUnlocked={adultUnlocked}
        onToggleAdult={setAdultUnlocked}
        onClose={() => setSettingsModalVisible(false)}
      />
    </SafeAreaView>
  );
}
