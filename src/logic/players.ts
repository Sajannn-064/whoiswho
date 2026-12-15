export const MIN_PLAYERS = 3;

export interface Player {
  id: string;
  name: string;
}

export interface AddPlayerResult {
  players: Player[];
  error: string | null;
}

function createPlayerId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Validates and adds a new player to the list.
 * Rejects empty names and case-insensitive duplicates.
 */
export function addPlayer(players: Player[], rawName: string): AddPlayerResult {
  const trimmed = rawName.trim();

  if (!trimmed) {
    return { players, error: 'Player name cannot be empty.' };
  }

  const normalized = trimmed.toLowerCase();
  const isDuplicate = players.some(
    (p) => p.name.trim().toLowerCase() === normalized
  );

  if (isDuplicate) {
    return { players, error: `"${trimmed}" is already in the game.` };
  }

  const newPlayer: Player = {
    id: createPlayerId(),
    name: trimmed,
  };

  return {
    players: [...players, newPlayer],
    error: null,
  };
}

/**
 * Removes a player by ID.
 */
export function removePlayer(players: Player[], id: string): Player[] {
  return players.filter((p) => p.id !== id);
}

/**
 * Moves a player from `fromIndex` to `toIndex` in the turn sequence.
 */
export function reorderPlayers(
  players: Player[],
  fromIndex: number,
  toIndex: number
): Player[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    fromIndex >= players.length ||
    toIndex < 0 ||
    toIndex >= players.length
  ) {
    return players;
  }

  const copy = [...players];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

/**
 * Slides a player one slot up or down in the turn sequence.
 */
export function movePlayer(
  players: Player[],
  index: number,
  direction: 'up' | 'down'
): Player[] {
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  return reorderPlayers(players, index, targetIndex);
}

/**
 * Creates a fresh active player list from a saved group's names.
 * Editing this list will never modify the saved group.
 */
export function loadGroupPlayers(names: string[]): Player[] {
  return names.map((name) => ({
    id: createPlayerId(),
    name: name.trim(),
  }));
}

/**
 * Returns true when there are enough players to start a round.
 */
export function canStartGame(players: Player[]): boolean {
  return players.length >= MIN_PLAYERS;
}
