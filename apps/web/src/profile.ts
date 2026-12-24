export type LocalProfile = {
  name: string;
  avatarIndex: number;
};

export const DEFAULT_LOCAL_PROFILE: Readonly<LocalProfile> = {
  name: "PLAYER",
  avatarIndex: 0,
};

export function filterProfileNameInput(value: string): string {
  return value.replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 16);
}

export function normalizeProfileName(value: string): string {
  const clean = filterProfileNameInput(value).trim();
  return clean || DEFAULT_LOCAL_PROFILE.name;
}

export function parseLocalProfile(raw: string | null): LocalProfile {
  if (!raw) return { ...DEFAULT_LOCAL_PROFILE };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { ...DEFAULT_LOCAL_PROFILE };
    const record = parsed as Record<string, unknown>;
    const name = typeof record.name === "string"
      ? normalizeProfileName(record.name)
      : DEFAULT_LOCAL_PROFILE.name;
    const avatarIndex = typeof record.avatarIndex === "number" &&
      Number.isInteger(record.avatarIndex) &&
      record.avatarIndex >= 0 &&
      record.avatarIndex < 4
      ? record.avatarIndex
      : DEFAULT_LOCAL_PROFILE.avatarIndex;
    return { name, avatarIndex };
  } catch {
    return { ...DEFAULT_LOCAL_PROFILE };
  }
}

export function serializeLocalProfile(profile: LocalProfile): string {
  const avatarIndex = Number.isInteger(profile.avatarIndex) &&
    profile.avatarIndex >= 0 &&
    profile.avatarIndex < 4
    ? profile.avatarIndex
    : DEFAULT_LOCAL_PROFILE.avatarIndex;
  return JSON.stringify({
    name: normalizeProfileName(profile.name),
    avatarIndex,
  });
}
