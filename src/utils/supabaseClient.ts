/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';
import { PlayerProfile } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

console.log('Supabase Connection Debug:', {
  url: supabaseUrl ? 'Found' : 'Missing',
  key: supabaseAnonKey ? 'Found' : 'Missing',
  isInitialized: supabaseUrl && supabaseAnonKey ? 'Yes' : 'No'
});

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export async function syncProfileToSupabase(profile: PlayerProfile): Promise<void> {
  if (!supabase) return;
  try {
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: profile.id,
        name: profile.name,
        avatar: profile.avatar,
        xp: profile.xp,
        level: profile.level,
        stars: profile.stars,
        coins: profile.coins,
        streak: profile.streak,
        highest_level_unlocked: profile.highestLevelUnlocked,
        wins: profile.wins,
        losses: profile.losses,
        date_of_birth: profile.dateOfBirth || null,
        parent_pin: profile.parentPin,
        screen_time_limit_minutes: profile.screenTimeLimitMinutes,
        sound_enabled: profile.soundEnabled,
        music_enabled: profile.musicEnabled,
        dark_mode: profile.darkMode,
        language: profile.language,
        allowed_browsers: profile.allowedBrowsers || null,
        restricted_browser_access: profile.restrictedBrowserAccess ?? false,
        updated_at: new Date().toISOString()
      });
    if (error) console.error('Supabase sync error:', error);
  } catch (err) {
    console.error('Failed to sync to Supabase:', err);
  }
}

export async function loadProfileFromSupabase(profileId: string): Promise<Partial<PlayerProfile> | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', profileId)
      .single();
    if (error) {
      if (error.code !== 'PGRST116') { // PGRST116 is single record not found
        console.error('Supabase load error:', error);
      }
      return null;
    }
    if (data) {
      return {
        id: data.id,
        name: data.name,
        avatar: data.avatar,
        xp: data.xp,
        level: data.level,
        stars: data.stars,
        coins: data.coins,
        streak: data.streak,
        highestLevelUnlocked: data.highest_level_unlocked,
        wins: data.wins,
        losses: data.losses,
        dateOfBirth: data.date_of_birth || '',
        parentPin: data.parent_pin,
        screenTimeLimitMinutes: data.screen_time_limit_minutes,
        soundEnabled: data.sound_enabled,
        musicEnabled: data.music_enabled,
        darkMode: data.dark_mode,
        language: data.language,
        allowedBrowsers: data.allowed_browsers || undefined,
        restrictedBrowserAccess: data.restricted_browser_access
      };
    }
  } catch (err) {
    console.error('Failed to load from Supabase:', err);
  }
  return null;
}

export async function getAllProfilesFromSupabase(): Promise<Partial<PlayerProfile>[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('updated_at', { ascending: false });
    if (error) {
      console.error('Supabase load all error:', error);
      return null;
    }
    if (data) {
      return data.map(d => ({
        id: d.id,
        name: d.name,
        avatar: d.avatar,
        xp: d.xp,
        level: d.level,
        stars: d.stars,
        coins: d.coins,
        streak: d.streak,
        highestLevelUnlocked: d.highest_level_unlocked,
        wins: d.wins,
        losses: d.losses,
        dateOfBirth: d.date_of_birth || '',
        parentPin: d.parent_pin,
        screenTimeLimitMinutes: d.screen_time_limit_minutes,
        soundEnabled: d.sound_enabled,
        musicEnabled: d.music_enabled,
        darkMode: d.dark_mode,
        language: d.language,
        allowedBrowsers: d.allowed_browsers || undefined,
        restrictedBrowserAccess: d.restricted_browser_access
      }));
    }
  } catch (err) {
    console.error('Failed to load all profiles:', err);
  }
  return null;
}

export async function deleteProfileFromSupabase(profileId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', profileId);
    if (error) {
      console.error('Supabase delete error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Failed to delete profile:', err);
    return false;
  }
}
