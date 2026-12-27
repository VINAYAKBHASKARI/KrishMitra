export interface LocalProfile {
  full_name: string;
  farm_location: string;
  farm_size: string;
  avatar_url: string;
}

const LEGACY_PROFILE_STORAGE_KEY = "agriadvisor_profile";
const PROFILE_STORAGE_PREFIX = "krishimitra_profile";

const DEFAULT_PROFILE: LocalProfile = {
  full_name: "",
  farm_location: "",
  farm_size: "",
  avatar_url: "",
};

const profileStorageKey = (userId: string) => {
  if (!userId) throw new Error("Sign in to access your profile.");
  return `${PROFILE_STORAGE_PREFIX}:${userId}`;
};

export const loadProfile = (userId: string): LocalProfile => {
  const storageKey = profileStorageKey(userId);
  let raw = localStorage.getItem(storageKey);
  const legacyProfile = localStorage.getItem(LEGACY_PROFILE_STORAGE_KEY);
  if (!raw && legacyProfile) {
    raw = legacyProfile;
    localStorage.setItem(storageKey, raw);
    localStorage.removeItem(LEGACY_PROFILE_STORAGE_KEY);
  } else if (raw && legacyProfile) {
    localStorage.removeItem(LEGACY_PROFILE_STORAGE_KEY);
  }

  if (!raw) return { ...DEFAULT_PROFILE };
  const parsed = JSON.parse(raw) as Partial<LocalProfile>;
  return {
    full_name: parsed.full_name || "",
    farm_location: parsed.farm_location || "",
    farm_size: parsed.farm_size || "",
    avatar_url: parsed.avatar_url || "",
  };
};

export const saveProfile = (userId: string, updates: Partial<LocalProfile>): LocalProfile => {
  const next: LocalProfile = { ...loadProfile(userId), ...updates };
  localStorage.setItem(profileStorageKey(userId), JSON.stringify(next));
  return next;
};
