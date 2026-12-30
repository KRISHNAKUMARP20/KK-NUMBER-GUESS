import { PlayerProfile } from '../types';
import { STARTER_AVATARS } from './rewards';

const PROFILE_KEY = 'kkguess_profile_v4';
const LEGACY_MIGRATION_KEY = 'kk_v4_clean';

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
  parentPin: '1234',
  screenTimeLimitMinutes: 60,
  soundEnabled: true,
  musicEnabled: true,
  darkMode: true,
  language: 'en',
  dateOfBirth: '',
  allowedBrowsers: ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera', 'Other'],
  restrictedBrowserAccess: false,
};

export function loadProfile(): PlayerProfile {
  try {
    if (localStorage.getItem(LEGACY_MIGRATION_KEY) !== '1') {
      localStorage.removeItem('kkguess_profile_v3');
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('kk_user_')) keysToRemove.push(k);
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      localStorage.setItem(LEGACY_MIGRATION_KEY, '1');
    }

    const data = localStorage.getItem(PROFILE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      // Deep merge fallback objects
      const merged = {
        ...DEFAULT_PROFILE,
        ...parsed,
        progress: {
          ...DEFAULT_PROFILE.progress,
          ...(parsed.progress || {}),
          subjectStats: {
            ...DEFAULT_PROFILE.progress.subjectStats,
            ...(parsed.progress?.subjectStats || {}),
          },
        },
        history: parsed.history || [],
        achievements: parsed.achievements || [],
        unlockedAvatars:
          Array.isArray(parsed.unlockedAvatars) && parsed.unlockedAvatars.length > 0
            ? Array.from(new Set([...STARTER_AVATARS, ...parsed.unlockedAvatars]))
            : [...STARTER_AVATARS],
        hintTokens: typeof parsed.hintTokens === 'number' ? parsed.hintTokens : DEFAULT_PROFILE.hintTokens,
        completedCategories: Array.isArray(parsed.completedCategories)
          ? parsed.completedCategories
          : [],
        categoryProgress: {
          ...DEFAULT_PROFILE.categoryProgress,
          ...(parsed.categoryProgress || {}),
        },
        language:
          parsed.language === 'en' ||
          parsed.language === 'ta' ||
          parsed.language === 'ml' ||
          parsed.language === 'hi'
            ? parsed.language
            : 'en',
      };
      if (!merged.id) {
        merged.id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
      }
      return merged;
    }
  } catch (e) {
    console.error('Failed to load profile', e);
  }
  
  const fresh = { ...DEFAULT_PROFILE };
  fresh.id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
  return fresh;
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save profile', e);
  }
}
