import { PlayerProfile } from '../types';

const PROFILE_KEY = 'kkguess_profile_v3';

export const DEFAULT_PROFILE: PlayerProfile = {
  id: '',
  name: '',
  avatar: '🦁',
  xp: 0,
  level: 1,
  stars: 10,
  coins: 50,
  streak: 0,
  lastPlayedDate: '',
  highestLevelUnlocked: 1,
  wins: 0,
  losses: 0,
  history: [],
  achievements: [],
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
