import { PlayerProfile } from '../types';

const PROFILE_KEY = 'kkguess_profile_v2';

export const DEFAULT_PROFILE: PlayerProfile = {
  highestLevelUnlocked: 1,
  wins: 0,
  losses: 0,
};

export function loadProfile(): PlayerProfile {
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return { ...DEFAULT_PROFILE, ...parsed };
    }
  } catch (e) {
    console.error('Failed to load profile', e);
  }
  return DEFAULT_PROFILE;
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save profile', e);
  }
}
