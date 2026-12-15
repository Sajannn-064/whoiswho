import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { DEFAULT_GROUPS, PlayerGroup } from '../logic/groups';
import {
  addPlayer as addPlayerLogic,
  canStartGame,
  loadGroupPlayers,
  movePlayer as movePlayerLogic,
  Player,
  removePlayer as removePlayerLogic,
  reorderPlayers as reorderPlayersLogic,
} from '../logic/players';
import {
  ChaosTier,
  createInitialUsedWords,
  createRound,
  RoundType,
  RoundState,
  UsedWordsByCategory,
} from '../logic/round';
import {
  Category,
  clampImposterCount,
  DEFAULT_SELECTED_CATEGORIES,
  toggleCategory as toggleCategoryLogic,
} from '../logic/settings';
import {
  loadGroupsFromStorage,
  saveGroupsToStorage,
} from '../storage/groupsStorage';
import { LoadingScreen } from '../components/LoadingScreen';

interface GameContextValue {
  players: Player[];
  groups: PlayerGroup[];
  selectedGroupId: string | null;
  selectedCategories: Category[];
  imposterCount: number;
  showImposterHint: boolean;
  showImposterCategory: boolean;
  chaosTier: ChaosTier;
  adultUnlocked: boolean;
  round: RoundState | null;
  currentPlayerIndex: number;
  addPlayer: (name: string) => string | null;
  removePlayer: (id: string) => void;
  movePlayer: (index: number, direction: 'up' | 'down') => void;
  reorderPlayers: (fromIndex: number, toIndex: number) => void;
  selectGroup: (group: PlayerGroup) => void;
  saveGroup: (group: PlayerGroup) => void;
  deleteGroup: (groupId: string) => void;
  toggleCategory: (category: Category) => void;
  setImposterCount: (count: number) => void;
  setShowImposterHint: (enabled: boolean) => void;
  setShowImposterCategory: (enabled: boolean) => void;
  setChaosTier: (tier: ChaosTier) => void;
  setAdultUnlocked: (enabled: boolean) => void;
  startRound: () => void;
  advancePlayer: () => boolean;
  resetRound: () => void;
  isReadyToStart: boolean;
}

const GameContext = createContext<GameContextValue | null>(null);

const MIN_LOADING_SCREEN_DURATION_MS = 2000;

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [isLoadingGroups, setIsLoadingGroups] = useState(true);
  const [hasMinimumLoadingTimeElapsed, setHasMinimumLoadingTimeElapsed] =
    useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [groups, setGroups] = useState<PlayerGroup[]>(DEFAULT_GROUPS);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const [selectedCategories, setSelectedCategories] = useState<Category[]>(
    DEFAULT_SELECTED_CATEGORIES
  );
  const [imposterCount, setImposterCountState] = useState(1);
  const [showImposterHint, setShowImposterHint] = useState(true);
  const [showImposterCategory, setShowImposterCategory] = useState(true);
  const [chaosTier, setChaosTier] = useState<ChaosTier>('off');
  const [adultUnlocked, setAdultUnlockedState] = useState(false);

  const [usedByCategory, setUsedByCategory] = useState<UsedWordsByCategory>(
    createInitialUsedWords
  );
  const [round, setRound] = useState<RoundState | null>(null);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const previousRoundType = useRef<RoundType | undefined>(undefined);

  useEffect(() => {
    let isMounted = true;
    const minimumLoadingTimer = setTimeout(() => {
      if (isMounted) {
        setHasMinimumLoadingTimeElapsed(true);
      }
    }, MIN_LOADING_SCREEN_DURATION_MS);

    loadGroupsFromStorage().then((saved) => {
      if (!isMounted) return;
      setGroups(saved);
      setIsLoadingGroups(false);
    });

    return () => {
      isMounted = false;
      clearTimeout(minimumLoadingTimer);
    };
  }, []);

  const addPlayer = (name: string): string | null => {
    const result = addPlayerLogic(players, name);
    if (!result.error) {
      setPlayers(result.players);
      setImposterCountState((prev) =>
        clampImposterCount(prev, result.players.length)
      );
    }
    return result.error;
  };

  const removePlayer = (id: string) => {
    setPlayers((prev) => {
      const next = removePlayerLogic(prev, id);
      setImposterCountState((count) => clampImposterCount(count, next.length));
      return next;
    });
  };

  const movePlayer = (index: number, direction: 'up' | 'down') => {
    setPlayers((prev) => movePlayerLogic(prev, index, direction));
  };

  const reorderPlayers = (fromIndex: number, toIndex: number) => {
    setPlayers((prev) => reorderPlayersLogic(prev, fromIndex, toIndex));
  };

  /**
   * Feeds all names from a saved group into the current player list.
   * Any edits/reordering to the current list will NOT change the saved group.
   */
  const selectGroup = (group: PlayerGroup) => {
    const loaded = loadGroupPlayers(group.playerNames);
    setPlayers(loaded);
    setSelectedGroupId(group.id);
    setImposterCountState((count) => clampImposterCount(count, loaded.length));
  };

  const saveGroup = (group: PlayerGroup) => {
    setGroups((prev) => {
      const exists = prev.some((g) => g.id === group.id);
      const next = exists
        ? prev.map((g) => (g.id === group.id ? group : g))
        : [...prev, group];
      saveGroupsToStorage(next);
      return next;
    });
  };

  const deleteGroup = (groupId: string) => {
    setGroups((prev) => {
      const next = prev.filter((g) => g.id !== groupId);
      saveGroupsToStorage(next);
      return next;
    });
    if (selectedGroupId === groupId) {
      setSelectedGroupId(null);
    }
  };

  const toggleCategory = (category: Category) => {
    setSelectedCategories((prev) => toggleCategoryLogic(prev, category));
  };

  const setImposterCount = (count: number) => {
    setImposterCountState(clampImposterCount(count, players.length));
  };

  const setAdultUnlocked = (enabled: boolean) => {
    setAdultUnlockedState(enabled);
    if (!enabled) {
      setSelectedCategories((prev) => prev.filter((c) => c !== '18+'));
    }
  };

  const startRound = () => {
    const result = createRound({
      players,
      selectedCategories,
      imposterCount,
      showImposterHint,
      chaosTier,
      usedByCategory,
      previousRoundType: previousRoundType.current,
    });
    setUsedByCategory(result.nextUsedByCategory);
    setRound(result.round);
    previousRoundType.current = result.round.roundType;
    setCurrentPlayerIndex(0);
  };

  const advancePlayer = (): boolean => {
    if (!round) return false;
    const nextIndex = currentPlayerIndex + 1;
    if (nextIndex < round.assignments.length) {
      setCurrentPlayerIndex(nextIndex);
      return true;
    }
    return false;
  };

  const resetRound = () => {
    setRound(null);
    setCurrentPlayerIndex(0);
  };

  const isReadyToStart =
    canStartGame(players) && selectedCategories.length > 0;

  return (
    <GameContext.Provider
      value={{
        players,
        groups,
        selectedGroupId,
        selectedCategories,
        imposterCount,
        showImposterHint,
        showImposterCategory,
        chaosTier,
        adultUnlocked,
        round,
        currentPlayerIndex,
        addPlayer,
        removePlayer,
        movePlayer,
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
        advancePlayer,
        resetRound,
        isReadyToStart,
      }}
    >
      {isLoadingGroups || !hasMinimumLoadingTimeElapsed ? (
        <LoadingScreen />
      ) : (
        children
      )}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used inside a GameProvider');
  }
  return ctx;
}
