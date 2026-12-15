import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_GROUPS, PlayerGroup } from '../logic/groups';

const GROUPS_STORAGE_KEY = 'whoiswho_saved_groups_v2';

export async function loadGroupsFromStorage(): Promise<PlayerGroup[]> {
  try {
    const raw = await AsyncStorage.getItem(GROUPS_STORAGE_KEY);
    if (raw === null) {
      await AsyncStorage.setItem(
        GROUPS_STORAGE_KEY,
        JSON.stringify(DEFAULT_GROUPS)
      );
      return DEFAULT_GROUPS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_GROUPS;

    // Ensure hardcoded default groups are present if not yet saved
    const existingIds = new Set(parsed.map((g: PlayerGroup) => g.id));
    const missingDefaults = DEFAULT_GROUPS.filter(
      (d) => !existingIds.has(d.id)
    );
    return missingDefaults.length > 0
      ? [...missingDefaults, ...parsed]
      : parsed;
  } catch {
    return DEFAULT_GROUPS;
  }
}

export async function saveGroupsToStorage(
  groups: PlayerGroup[]
): Promise<void> {
  try {
    await AsyncStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(groups));
  } catch {
    // Ignore storage write errors so offline gameplay continues smoothly
  }
}
