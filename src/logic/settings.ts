export const PUBLIC_CATEGORIES = [
  'Food',
  'Places',
  'College life',
  'Nepali culture',
  'Objects',
  'Engineering',
] as const;

export const CATEGORIES = [...PUBLIC_CATEGORIES, '18+'] as const;

export type Category = (typeof CATEGORIES)[number];

export const DEFAULT_SELECTED_CATEGORIES: Category[] = [...PUBLIC_CATEGORIES];

/**
 * Keeps the custom imposter count within valid bounds:
 * at least 1 and at most (playerCount - 1), or 1 if fewer than 2 players.
 */
export function clampImposterCount(count: number, playerCount: number): number {
  const maxImposters = Math.max(1, playerCount - 1);
  if (!Number.isFinite(count) || count < 1) {
    return 1;
  }
  return Math.min(Math.floor(count), maxImposters);
}

/**
 * Toggles a category in the selected list.
 */
export function toggleCategory(
  selected: Category[],
  category: Category
): Category[] {
  if (selected.includes(category)) {
    return selected.filter((c) => c !== category);
  }
  return [...selected, category];
}
