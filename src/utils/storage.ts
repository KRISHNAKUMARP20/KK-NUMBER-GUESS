import { PlayerProfile } from '../types';
import { STARTER_AVATARS } from './rewards';

const PROFILE_KEY = 'kkguess_profile_v4';
const PROFILE_BACKUP_KEY = 'kkguess_profile_v4_bak';
const LEGACY_PROFILE_KEY = 'kkguess_profile_v3';

export const DEFAULT_PROFILE: PlayerProfile = {
  id: '',
  name: '',
  avatar: '🦁',
  xp: 0,
  level: 1,
  stars: 0,
  coins: 0,
  streak: 0,
  lastPlayedDate: '',
  highestLevelUnlocked: 1,
  wins: 0,
  losses: 0,
  history: [],
  achievements: [],
  unlockedAvatars: [...STARTER_AVATARS],
  hintTokens: 0,
  completedCategories: [],
  categoryProgress: {
    easy: 0,
    medium: 0,
    hard: 0,
    extreme: 0,
  },
  progress: {
    totalQuestionsSolved: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    averageSpeedSeconds: 0,
    strongAreas: [],
    weakAreas: [],
    subjectStats: {},
  },
  parentPin: '',
  screenTimeLimitMinutes: 60,
  soundEnabled: true,
  musicEnabled: true,
  darkMode: true,
  language: 'en',
  dateOfBirth: '',
  allowedBrowsers: ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera', 'Other'],
  restrictedBrowserAccess: false,
};

interface StoredEnvelope {
  v: number;
  hash: string;
  data: Partial<PlayerProfile>;
}

function computeIntegrityHash(payload: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const c = payload.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16)}-${(h2 >>> 0).toString(16)}`;
}

const WEAK_PINS = new Set([
  '0000', '1111', '2222', '3333', '4444', '5555',
  '6666', '7777', '8888', '9999', '1234', '4321',
]);

export function isWeakPin(pin: string): boolean {
  return !/^\d{4}$/.test(pin) || WEAK_PINS.has(pin);
}

export function hashPin(pin: string): string {
  if (!/^\d{4}$/.test(pin)) return '';
  return `pin_v4:${computeIntegrityHash(`kk-mindforge-pin-salt:${pin}`)}`;
}

export function verifyParentPin(inputPin: string, storedPin: string): boolean {
  if (!storedPin) return true;
  if (storedPin.startsWith('pin_v4:')) {
    return hashPin(inputPin) === storedPin;
  }
  return inputPin === storedPin;
}

function clampNonNeg(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.floor(val) : fallback;
}

function clampRange(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

export function normalizeProfile(raw: Partial<PlayerProfile> | null | undefined): PlayerProfile {
  const parsed = raw || {};
  const validCategories = new Set(['easy', 'medium', 'hard', 'extreme']);
  const completedCategories = Array.isArray(parsed.completedCategories)
    ? Array.from(new Set(parsed.completedCategories.filter(c => validCategories.has(c)))) as (
        | 'easy'
        | 'medium'
        | 'hard'
        | 'extreme'
      )[]
    : [];

  const rawCatProg = parsed.categoryProgress || ({} as Partial<PlayerProfile['categoryProgress']>);

  const merged: PlayerProfile = {
    ...DEFAULT_PROFILE,
    ...parsed,
    xp: clampNonNeg(parsed.xp, 0),
    level: Math.max(1, clampNonNeg(parsed.level, 1)),
    stars: clampNonNeg(parsed.stars, 0),
    coins: clampNonNeg(parsed.coins, 0),
    streak: clampNonNeg(parsed.streak, 0),
    highestLevelUnlocked: Math.max(1, clampNonNeg(parsed.highestLevelUnlocked, 1)),
    wins: clampNonNeg(parsed.wins, 0),
    losses: clampNonNeg(parsed.losses, 0),
    hintTokens: clampNonNeg(parsed.hintTokens, 0),
    completedCategories,
    categoryProgress: {
      easy: clampRange(rawCatProg.easy, 0, 50, 0),
      medium: clampRange(rawCatProg.medium, 0, 250, 0),
      hard: clampRange(rawCatProg.hard, 0, 1000, 0),
      extreme: clampRange(rawCatProg.extreme, 0, 5000, 0),
    },
    progress: {
      ...DEFAULT_PROFILE.progress,
      ...(parsed.progress || {}),
      totalQuestionsSolved: clampNonNeg(parsed.progress?.totalQuestionsSolved, 0),
      correctAnswers: clampNonNeg(parsed.progress?.correctAnswers, 0),
      wrongAnswers: clampNonNeg(parsed.progress?.wrongAnswers, 0),
      subjectStats: {
        ...DEFAULT_PROFILE.progress.subjectStats,
        ...(parsed.progress?.subjectStats || {}),
      },
    },
    history: Array.isArray(parsed.history) ? parsed.history.slice(0, 200) : [],
    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    unlockedAvatars:
      Array.isArray(parsed.unlockedAvatars) && parsed.unlockedAvatars.length > 0
        ? Array.from(new Set([...STARTER_AVATARS, ...parsed.unlockedAvatars]))
        : [...STARTER_AVATARS],
    language:
      parsed.language === 'en' ||
      parsed.language === 'ta' ||
      parsed.language === 'ml' ||
      parsed.language === 'hi'
        ? parsed.language
        : 'en',
    parentPin:
      typeof parsed.parentPin === 'string' && parsed.parentPin.startsWith('pin_v4:')
        ? parsed.parentPin
        : typeof parsed.parentPin === 'string' &&
          /^\d{4}$/.test(parsed.parentPin) &&
          !isWeakPin(parsed.parentPin)
        ? hashPin(parsed.parentPin)
        : '',
  };

  if (!merged.id) {
    merged.id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 15);
  }

  return merged;
}

function serializeEnvelope(profile: PlayerProfile): string {
  const dataJson = JSON.stringify(profile);
  const envelope: StoredEnvelope = {
    v: 4,
    hash: computeIntegrityHash(dataJson),
    data: profile,
  };
  return JSON.stringify(envelope);
}

export function parseStoredProfile(raw: string | null): PlayerProfile | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredEnvelope> & Partial<PlayerProfile>;
    if (parsed && typeof parsed === 'object' && parsed.v === 4 && parsed.data && parsed.hash) {
      const dataJson = JSON.stringify(parsed.data);
      if (computeIntegrityHash(dataJson) !== parsed.hash) {
        return null;
      }
      return normalizeProfile(parsed.data);
    }
    if (parsed && typeof parsed === 'object') {
      return normalizeProfile(parsed);
    }
  } catch {
    return null;
  }
  return null;
}

export function loadProfile(): PlayerProfile {
  try {
    const primary = parseStoredProfile(localStorage.getItem(PROFILE_KEY));
    if (primary) return primary;

    const backup = parseStoredProfile(localStorage.getItem(PROFILE_BACKUP_KEY));
    if (backup) {
      saveProfile(backup);
      return backup;
    }

    const legacy = parseStoredProfile(localStorage.getItem(LEGACY_PROFILE_KEY));
    if (legacy) {
      saveProfile(legacy);
      return legacy;
    }
  } catch (e) {
    console.error('Failed to load profile', e);
  }

  return normalizeProfile({ ...DEFAULT_PROFILE });
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    const normalized = normalizeProfile(profile);
    const payload = serializeEnvelope(normalized);
    localStorage.setItem(PROFILE_KEY, payload);
    localStorage.setItem(PROFILE_BACKUP_KEY, payload);
  } catch (e) {
    console.error('Failed to save profile', e);
  }
}

export function saveUserRecord(profile: PlayerProfile): void {
  try {
    const normalized = normalizeProfile(profile);
    const payload = serializeEnvelope(normalized);
    if (normalized.name?.trim()) {
      const nameKey = `kk_user_${normalized.name.trim().toLowerCase()}_${normalized.dateOfBirth || ''}`;
      localStorage.setItem(nameKey, payload);
    }
    if (normalized.id?.trim()) {
      localStorage.setItem(`kk_uid_${normalized.id.trim()}`, payload);
    }
  } catch (e) {
    console.error('Failed to save user record', e);
  }
}

export function loadUserRecord(storageKey: string): PlayerProfile | null {
  try {
    return parseStoredProfile(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

export function exportProfileBackup(profile: PlayerProfile): string {
  return serializeEnvelope(normalizeProfile(profile));
}

export function importProfileBackup(rawJson: string): PlayerProfile | null {
  return parseStoredProfile(rawJson);
}
