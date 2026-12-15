import { WORD_BANK, WordPair } from '../data/words';
import { Player } from './players';
import { CATEGORIES, Category } from './settings';

export type RoundType = 'classic' | 'only_one_real' | 'all_imposters';
export type ChaosTier = 'off' | 'lite' | 'extreme' | 'extreme_pro';

export type UsedWordsByCategory = Record<Category, number[]>;

export interface PlayerAssignment {
  playerId: string;
  playerName: string;
  isImposter: boolean;
  /** Secret word for normal players, or hint/unrelated word for imposters (null if hint disabled). */
  cardWord: string | null;
}

export interface RoundState {
  roundType: RoundType;
  chaosTier: ChaosTier;
  category: Category;
  realWord: string | null;
  pairedHint: string | null;
  startingPlayerName: string;
  assignments: PlayerAssignment[];
}

export function createInitialUsedWords(): UsedWordsByCategory {
  return {
    Food: [],
    Places: [],
    'College life': [],
    'Nepali culture': [],
    Objects: [],
    Engineering: [],
    '18+': [],
  };
}

function pickRandomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function pickChaosRoundType(
  chaosTier: 'extreme' | 'extreme_pro',
  previousRoundType?: RoundType
): RoundType {
  const outcomes =
    chaosTier === 'extreme'
      ? [
          { type: 'classic' as const, weight: 3 },
          { type: 'all_imposters' as const, weight: 2 },
        ]
      : [
          { type: 'classic' as const, weight: 3 },
          { type: 'only_one_real' as const, weight: 3 },
          { type: 'all_imposters' as const, weight: 2 },
        ];
  const eligibleOutcomes =
    previousRoundType === 'all_imposters'
      ? outcomes.filter(({ type }) => type !== 'all_imposters')
      : outcomes;
  const totalWeight = eligibleOutcomes.reduce(
    (total, outcome) => total + outcome.weight,
    0
  );
  let choice = Math.random() * totalWeight;

  for (const outcome of eligibleOutcomes) {
    choice -= outcome.weight;
    if (choice < 0) return outcome.type;
  }

  return eligibleOutcomes[eligibleOutcomes.length - 1].type;
}

function pickRandomIndices(total: number, count: number): Set<number> {
  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return new Set(indices.slice(0, count));
}

/**
 * Picks a word pair from the selected categories without repeating any word
 * in a category until that category runs out.
 */
function pickNonRepeatingWordPair(
  selectedCategories: Category[],
  usedByCategory: UsedWordsByCategory
): {
  category: Category;
  pair: WordPair;
  nextUsedByCategory: UsedWordsByCategory;
} {
  const activeCategories =
    selectedCategories.length > 0 ? selectedCategories : [...CATEGORIES];
  const category = pickRandomItem(activeCategories);
  const pairs = WORD_BANK[category];
  const alreadyUsed = usedByCategory[category] ?? [];

  let availableIndices = pairs
    .map((_, idx) => idx)
    .filter((idx) => !alreadyUsed.includes(idx));

  let resetUsed = alreadyUsed;
  if (availableIndices.length === 0) {
    // Category ran out — reset only this category's history
    resetUsed = [];
    availableIndices = pairs.map((_, idx) => idx);
  }

  const chosenIndex = pickRandomItem(availableIndices);
  const nextUsedByCategory: UsedWordsByCategory = {
    ...usedByCategory,
    [category]: [...resetUsed, chosenIndex],
  };

  return {
    category,
    pair: pairs[chosenIndex],
    nextUsedByCategory,
  };
}

/**
 * Picks `count` different random words from across the word bank
 * for the "All imposters" Chaos round.
 */
function pickDistinctUnrelatedWords(count: number): string[] {
  const allWords = new Set<string>();
  for (const cat of CATEGORIES) {
    for (const pair of WORD_BANK[cat]) {
      allWords.add(pair.real);
      allWords.add(pair.similar);
    }
  }
  const pool = Array.from(allWords);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export interface CreateRoundParams {
  players: Player[];
  selectedCategories: Category[];
  imposterCount: number;
  showImposterHint: boolean;
  chaosTier: ChaosTier;
  usedByCategory: UsedWordsByCategory;
  previousRoundType?: RoundType;
}

export interface CreateRoundResult {
  round: RoundState;
  nextUsedByCategory: UsedWordsByCategory;
}

/**
 * Decides the entire round once at the start of the round.
 */
export function createRound({
  players,
  selectedCategories,
  imposterCount,
  showImposterHint,
  chaosTier,
  usedByCategory,
  previousRoundType,
}: CreateRoundParams): CreateRoundResult {
  const isAnyChaos = chaosTier !== 'off';
  const roundType: RoundType =
    chaosTier === 'extreme_pro'
      ? pickChaosRoundType('extreme_pro', previousRoundType)
      : chaosTier === 'extreme'
        ? pickChaosRoundType('extreme', previousRoundType)
        : chaosTier === 'lite'
          ? pickRandomItem<RoundType>(['classic', 'only_one_real'])
          : 'classic';
  const startingPlayerName = pickRandomItem(players).name;

  if (roundType === 'all_imposters') {
    const unrelatedWords = pickDistinctUnrelatedWords(players.length);
    const category = pickRandomItem(
      selectedCategories.length > 0 ? selectedCategories : [...CATEGORIES]
    );

    const assignments: PlayerAssignment[] = players.map((player, index) => ({
      playerId: player.id,
      playerName: player.name,
      isImposter: true,
      cardWord: unrelatedWords[index],
    }));

    return {
      round: {
        roundType,
        chaosTier,
        category,
        realWord: null,
        pairedHint: null,
        startingPlayerName,
        assignments,
      },
      nextUsedByCategory: usedByCategory,
    };
  }

  const { category, pair, nextUsedByCategory } = pickNonRepeatingWordPair(
    selectedCategories,
    usedByCategory
  );

  if (roundType === 'only_one_real') {
    const realIndex = Math.floor(Math.random() * players.length);
    const assignments: PlayerAssignment[] = players.map((player, index) => {
      const isImposter = index !== realIndex;
      return {
        playerId: player.id,
        playerName: player.name,
        isImposter,
        cardWord: isImposter
          ? showImposterHint
            ? pair.similar
            : null
          : pair.real,
      };
    });

    return {
      round: {
        roundType,
        chaosTier,
        category,
        realWord: pair.real,
        pairedHint: showImposterHint ? pair.similar : null,
        startingPlayerName,
        assignments,
      },
      nextUsedByCategory,
    };
  }

  // Classic mode (Chaos tiers use 1 imposter; Normal uses custom imposterCount)
  const targetImposters = isAnyChaos
    ? 1
    : Math.min(Math.max(1, imposterCount), Math.max(1, players.length - 1));
  const imposterSet = pickRandomIndices(players.length, targetImposters);

  const assignments: PlayerAssignment[] = players.map((player, index) => {
    const isImposter = imposterSet.has(index);
    return {
      playerId: player.id,
      playerName: player.name,
      isImposter,
      cardWord: isImposter
        ? showImposterHint
          ? pair.similar
          : null
        : pair.real,
    };
  });

  return {
    round: {
      roundType,
      chaosTier,
      category,
      realWord: pair.real,
      pairedHint: showImposterHint ? pair.similar : null,
      startingPlayerName,
      assignments,
    },
    nextUsedByCategory,
  };
}
