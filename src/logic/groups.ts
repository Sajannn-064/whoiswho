export interface PlayerGroup {
  id: string;
  name: string;
  playerNames: string[];
}

export const DEFAULT_GROUPS: PlayerGroup[] = [
  {
    id: 'default-nepal-bidhuth-pradikaran',
    name: 'Nepal BIdhuth Pradikaran',
    playerNames: [
      'Sajann',
      'Sadichchha',
      'Dibya',
      'Aayush',
      'Apekhya',
      'Pratistha',
      'Abhinav',
      'Kripal',
    ],
  },
];

export interface GroupMemberResult {
  names: string[];
  error: string | null;
}

/**
 * Validates a group name. Returns an error string or null if valid.
 */
export function validateGroupName(
  rawName: string,
  existingGroups: PlayerGroup[],
  editingGroupId?: string
): string | null {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return 'Group name cannot be empty.';
  }
  const normalized = trimmed.toLowerCase();
  const duplicate = existingGroups.some(
    (g) =>
      g.id !== editingGroupId && g.name.trim().toLowerCase() === normalized
  );
  if (duplicate) {
    return `A group named "${trimmed}" already exists.`;
  }
  return null;
}

/**
 * Adds a member name to a group's list (no empty or duplicate names).
 */
export function addGroupMember(
  names: string[],
  rawName: string
): GroupMemberResult {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return { names, error: 'Player name cannot be empty.' };
  }
  const normalized = trimmed.toLowerCase();
  if (names.some((n) => n.trim().toLowerCase() === normalized)) {
    return { names, error: `"${trimmed}" is already in this group.` };
  }
  return { names: [...names, trimmed], error: null };
}

/**
 * Removes a member name from a group by index.
 */
export function removeGroupMember(names: string[], index: number): string[] {
  return names.filter((_, i) => i !== index);
}

/**
 * Slides a member name up or down in a group's sequence.
 */
export function moveGroupMember(
  names: string[],
  index: number,
  direction: 'up' | 'down'
): string[] {
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (
    index < 0 ||
    index >= names.length ||
    targetIndex < 0 ||
    targetIndex >= names.length
  ) {
    return names;
  }
  const copy = [...names];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, moved);
  return copy;
}
