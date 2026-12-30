import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayerProfile, LevelConfig } from './types';
import { loadProfile, saveProfile, DEFAULT_PROFILE } from './utils/storage';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import RewardsShopView from './components/RewardsShopView';
import InfoGuideView from './components/InfoGuideView';
import { t } from './utils/i18n';
import { buildCategoryLevelConfig, CATEGORY_CONFIG, generateLevelConfig } from './utils/levelEngine';

import { ParticleBackground } from './components/ParticleBackground';
import { LobbyView } from './components/LobbyView';
import { GameView } from './components/GameView';
import { NumberGuessMenu } from './components/NumberGuessMenu';
import { MathsAcademy } from './components/MathsAcademy';
import { BrainGames } from './components/BrainGames';
import { DailyChallenge } from './components/DailyChallenge';
import { ProgressView } from './components/ProgressView';
import { AchievementsView } from './components/AchievementsView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { ParentModeView } from './components/ParentModeView';
import { AdminModeView } from './components/AdminModeView';
import { soundFx } from './utils/audio';
import { detectBrowser } from './utils/browser';
import { Shield, Lock, Laptop, Download } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { firebaseAuth, googleProvider, isFirebaseConfigured } from './utils/firebaseClient';

type ActivePage =
  | 'home'
  | 'lobby'
  | 'number-guess'
  | 'number-guess-game'
  | 'maths'
  | 'brain'
  | 'daily'
  | 'achievements'
  | 'progress'
  | 'profile'
  | 'parent'
  | 'settings'
  | 'shop'
  | 'info'
  | 'admin';

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(loadProfile);
  const [page, setPage] = useState<ActivePage>(() => {
    const isLoggedIn = localStorage.getItem('kk_logged_in') === 'true';
    const saved = localStorage.getItem('kk_active_page') as ActivePage | null;
    if (saved && saved !== 'home' && saved !== 'number-guess-game') return saved;
    return isLoggedIn ? 'lobby' : 'home';
  });
  const pageRef = useRef<ActivePage>(page);

  useEffect(() => {
    pageRef.current = page;
    localStorage.setItem('kk_active_page', page);
  }, [page]);

  // Android hardware back button handling
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let active = true;
    let listenerHandle: { remove: () => Promise<void> } | null = null;

    CapacitorApp.addListener('backButton', () => {
      const current = pageRef.current;
      if (current === 'number-guess-game') {
        setPage('number-guess');
      } else if (current === 'admin' || current === 'info') {
        setPage(localStorage.getItem('kk_logged_in') === 'true' ? 'lobby' : 'home');
      } else if (current !== 'lobby' && current !== 'home') {
        setPage('lobby');
      } else {
        CapacitorApp.exitApp();
      }
    }).then(handle => {
      if (active) {
        listenerHandle = handle;
      } else {
        handle.remove();
      }
    });

    return () => {
      active = false;
      listenerHandle?.remove();
    };
  }, []);
  const [activeLevelConfig, setActiveLevelConfig] = useState<LevelConfig | null>(null);
  const [gameKey, setGameKey] = useState<number>(0);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);

  // Browser restriction bypass state
  const [tempBypassBrowserBlock, setTempBypassBrowserBlock] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<boolean>(false);

  // Landing page verification inputs
  const [welcomeName, setWelcomeName] = useState<string>('');
  const [welcomeDob, setWelcomeDob] = useState<string>('');
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseAuth) return;

    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      if (!user) return;
      const displayName = user.displayName || user.email?.split('@')[0] || 'Student';
      const userKey = `kk_user_${displayName.toLowerCase()}_`;
      let restored: PlayerProfile | null = null;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(userKey)) {
          try {
            restored = JSON.parse(localStorage.getItem(key) || '') as PlayerProfile;
            break;
          } catch {
            // ignore
          }
        }
      }
      if (restored) {
        setProfile({
          ...DEFAULT_PROFILE,
          ...restored,
          id: user.uid,
          name: restored.name || displayName,
          unlockedAvatars:
            Array.isArray(restored.unlockedAvatars) && restored.unlockedAvatars.length > 0
              ? Array.from(new Set([...DEFAULT_PROFILE.unlockedAvatars, ...restored.unlockedAvatars]))
              : [...DEFAULT_PROFILE.unlockedAvatars],
          hintTokens:
            typeof restored.hintTokens === 'number' ? restored.hintTokens : DEFAULT_PROFILE.hintTokens,
        });
      } else {
        setProfile({
          ...DEFAULT_PROFILE,
          id: user.uid,
          name: displayName,
        });
      }
      localStorage.setItem('kk_logged_in', 'true');
      setPage(prev => (prev === 'home' ? 'lobby' : prev));
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setGoogleAuthError(null);
    soundFx.playClick(500);
    if (!isFirebaseConfigured || !firebaseAuth) {
      setGoogleAuthError('Firebase is not configured yet. Add your 4 VITE_FIREBASE_* keys to .env.');
      return;
    }
    try {
      if (Capacitor.isNativePlatform()) {
        const result = await FirebaseAuthentication.signInWithGoogle();
        const idToken = result.credential?.idToken;
        if (idToken) {
          const credential = GoogleAuthProvider.credential(idToken);
          await signInWithCredential(firebaseAuth, credential);
        } else if (result.user) {
          const displayName = result.user.displayName || result.user.email?.split('@')[0] || 'Student';
          localStorage.setItem('kk_logged_in', 'true');
          setProfile({
            ...DEFAULT_PROFILE,
            id: result.user?.uid || 'native-google-user',
            name: displayName,
          });
          setPage('lobby');
        } else {
          setGoogleAuthError('Google sign-in returned no credentials. Please try again.');
        }
        return;
      }
      await signInWithPopup(firebaseAuth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (
        Capacitor.isNativePlatform() &&
        /WILL_BE_OVERRIDDEN|default_web_client_id|FirebaseApp|NoCredential|DEVELOPER_ERROR|10:/i.test(msg)
      ) {
        setGoogleAuthError(
          'Android Google Sign-In needs google-services.json + SHA-1 in Firebase Console. Use Student Name & Date of Birth to play now.'
        );
      } else {
        setGoogleAuthError(msg);
      }
    }
  };

  useEffect(() => {
    if (profile) {
      setWelcomeName(profile.name || '');
      setWelcomeDob(profile.dateOfBirth || '');
      if (profile.name?.trim()) {
        const userKey = `kk_user_${profile.name.trim().toLowerCase()}_${profile.dateOfBirth || ''}`;
        localStorage.setItem(userKey, JSON.stringify(profile));
      }
    }
  }, [profile]);

  const handleLandingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = welcomeName.trim();
    if (!trimmedName) return;
    soundFx.playCorrect();

    if (trimmedName.toLowerCase() === 'krishnakumar' && welcomeDob === '1010-10-10') {
      setPage('admin');
      return;
    }

    const userKey = `kk_user_${trimmedName.toLowerCase()}_${welcomeDob}`;
    const savedUser = localStorage.getItem(userKey);
    localStorage.setItem('kk_logged_in', 'true');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as Partial<PlayerProfile>;
        setProfile({
          ...DEFAULT_PROFILE,
          ...parsed,
          unlockedAvatars:
            Array.isArray(parsed.unlockedAvatars) && parsed.unlockedAvatars.length > 0
              ? Array.from(new Set([...DEFAULT_PROFILE.unlockedAvatars, ...parsed.unlockedAvatars]))
              : [...DEFAULT_PROFILE.unlockedAvatars],
          hintTokens:
            typeof parsed.hintTokens === 'number' ? parsed.hintTokens : DEFAULT_PROFILE.hintTokens,
        });
        setPage('lobby');
        return;
      } catch {
        // Fallback to updating current profile
      }
    }
    setProfile({
      ...DEFAULT_PROFILE,
      id: `${trimmedName.toLowerCase().replace(/\s+/g, '-')}-${welcomeDob || 'guest'}`,
      name: trimmedName,
      dateOfBirth: welcomeDob,
    });
    setPage('lobby');
  };

  const currentBrowser = detectBrowser();
  const isBrowserBlocked =
    !!profile.restrictedBrowserAccess &&
    !!profile.allowedBrowsers &&
    !profile.allowedBrowsers.includes(currentBrowser) &&
    !tempBypassBrowserBlock;

  // Initialize Sound Engine configuration on startup
  useEffect(() => {
    soundFx.configure(profile.soundEnabled, 0.8, profile.musicEnabled, 0.4);
    if (profile.musicEnabled) {
      soundFx.startAmbientBgm();
    }
  }, []);

  // Listen for installation event
  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt || !('prompt' in installPrompt)) return;
    await (installPrompt as Event & { prompt: () => Promise<void> }).prompt();
    setInstallPrompt(null);
  };

  // Auto-save changes in the profile to LocalStorage
  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  // Launch Number Guess game with custom configs
  const handleLaunchGuessGame = (config: LevelConfig) => {
    setActiveLevelConfig(config);
    setGameKey(k => k + 1);
    setPage('number-guess-game');
  };

  // Record Number Guess win/loss, update XP & unlock levels
  const handleResult = (won: boolean) => {
    setProfile(prev => {
      const nextWins = prev.wins + (won ? 1 : 0);
      const nextLosses = prev.losses + (won ? 0 : 1);
      
      let nextHighest = prev.highestLevelUnlocked;
      if (won && activeLevelConfig && activeLevelConfig.levelNumber === prev.highestLevelUnlocked) {
        nextHighest = Math.min(10000, prev.highestLevelUnlocked + 1);
      }

      // Gamification rewards on winning a number guess + 5 free bulbs per completed category (20 total)
      const prevCatProgress = prev.categoryProgress || { easy: 0, medium: 0, hard: 0, extreme: 0 };
      const activeCat = activeLevelConfig?.category;
      const nextCatProgress = { ...prevCatProgress };
      let completedCatNow: 'easy' | 'medium' | 'hard' | 'extreme' | undefined;

      if (won && activeLevelConfig && activeCat) {
        const totalForCat = CATEGORY_CONFIG[activeCat].totalLevels;
        const updatedCount = Math.min(
          totalForCat,
          Math.max(prevCatProgress[activeCat] ?? 0, activeLevelConfig.levelNumber)
        );
        nextCatProgress[activeCat] = updatedCount;
        if (updatedCount >= totalForCat) {
          completedCatNow = activeCat;
        }
      }

      const prevCompleted = prev.completedCategories || [];
      const isFirstCatCompletion = Boolean(completedCatNow && !prevCompleted.includes(completedCatNow));
      const bonusCategoryHints = isFirstCatCompletion ? 5 : 0;
      const nextCompletedCategories =
        isFirstCatCompletion && completedCatNow
          ? [...prevCompleted, completedCatNow]
          : prevCompleted;

      let xpEarned = won ? 50 : 10;
      let coinsEarned = won ? 10 : 0;
      let starsEarned = won ? 1 : 0;
      const milestoneHints = won ? 1 : 0;
      let hintsEarned = milestoneHints + bonusCategoryHints;

      let nextXp = prev.xp + xpEarned;
      let nextLevel = prev.level;
      const xpNeeded = nextLevel * 100;
      if (nextXp >= xpNeeded) {
        nextXp -= xpNeeded;
        nextLevel += 1;
        setTimeout(() => soundFx.playCorrect(), 800);
      }

      return {
        ...prev,
        wins: nextWins,
        losses: nextLosses,
        highestLevelUnlocked: nextHighest,
        completedCategories: nextCompletedCategories,
        categoryProgress: nextCatProgress,
        xp: nextXp,
        level: nextLevel,
        coins: prev.coins + coinsEarned,
        stars: prev.stars + starsEarned,
        hintTokens: (prev.hintTokens ?? 0) + hintsEarned,
        progress: {
          ...prev.progress,
          totalQuestionsSolved: prev.progress.totalQuestionsSolved + 1,
          correctAnswers: prev.progress.correctAnswers + (won ? 1 : 0),
          wrongAnswers: prev.progress.wrongAnswers + (won ? 0 : 1),
        },
      };
    });
  };

  const handleNextLevel = () => {
    if (!activeLevelConfig) return;
    const cat = activeLevelConfig.category;
    if (cat) {
      const total = CATEGORY_CONFIG[cat].totalLevels;
      if (activeLevelConfig.levelNumber < total) {
        setActiveLevelConfig(buildCategoryLevelConfig(cat, activeLevelConfig.levelNumber + 1));
        setGameKey(k => k + 1);
      } else {
        setPage('number-guess');
      }
      return;
    }
    setPage('number-guess');
  };

  const handleRetry = () => {
    if (!activeLevelConfig) return;
    if (activeLevelConfig.category) {
      setActiveLevelConfig(
        buildCategoryLevelConfig(activeLevelConfig.category, activeLevelConfig.levelNumber)
      );
      setGameKey(k => k + 1);
      return;
    }
    const freshConfig = activeLevelConfig.levelNumber > 0
      ? generateLevelConfig(activeLevelConfig.levelNumber)
      : {
          ...activeLevelConfig,
          targetNumber: Math.floor(Math.random() * (activeLevelConfig.maxRange - activeLevelConfig.minRange + 1)) + activeLevelConfig.minRange
        };
    setActiveLevelConfig(freshConfig);
    setGameKey(k => k + 1);
  };

  // Add rewards earned in Academy and Brain games
  const handleAddRewards = (coins: number, stars: number, xp: number, topic: string, correct: boolean) => {
    setProfile(prev => {
      let nextXp = prev.xp + xp;
      let nextLevel = prev.level;
      const xpNeeded = nextLevel * 100;
      if (nextXp >= xpNeeded) {
        nextXp -= xpNeeded;
        nextLevel += 1;
        setTimeout(() => soundFx.playCorrect(), 500);
      }

      // Deep copy subjectStats
      const nextSubjectStats = { ...prev.progress.subjectStats };
      if (!nextSubjectStats[topic]) {
        nextSubjectStats[topic] = { solved: 0, correct: 0, totalTimeSeconds: 0 };
      }
      nextSubjectStats[topic].solved += 1;
      nextSubjectStats[topic].correct += correct ? 1 : 0;
      nextSubjectStats[topic].totalTimeSeconds += 5; // simulated speed average

      const milestoneHints = correct ? 1 : 0;

      return {
        ...prev,
        coins: prev.coins + coins,
        stars: prev.stars + stars,
        hintTokens: (prev.hintTokens ?? 0) + milestoneHints,
        xp: nextXp,
        level: nextLevel,
        progress: {
          ...prev.progress,
          totalQuestionsSolved: prev.progress.totalQuestionsSolved + 1,
          correctAnswers: prev.progress.correctAnswers + (correct ? 1 : 0),
          wrongAnswers: prev.progress.wrongAnswers + (correct ? 0 : 1),
          subjectStats: nextSubjectStats,
        },
      };
    });
  };

  // Daily Streak extension handler
  const handleCompleteDailyChallenge = (streakInc: boolean) => {
    const today = new Date().toISOString().split('T')[0];
    setProfile(prev => {
      let nextStreak = prev.streak;
      if (prev.lastPlayedDate !== today) {
        // If they played yesterday, increment. If not, reset/set to 1.
        if (prev.lastPlayedDate) {
          const last = new Date(prev.lastPlayedDate);
          const current = new Date(today);
          const diffDays = Math.ceil((current.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
          nextStreak = diffDays === 1 ? prev.streak + 1 : 1;
        } else {
          nextStreak = 1;
        }
      }

      let nextXp = prev.xp + 100;
      let nextLevel = prev.level;
      const xpNeeded = nextLevel * 100;
      if (nextXp >= xpNeeded) {
        nextXp -= xpNeeded;
        nextLevel += 1;
      }

      return {
        ...prev,
        coins: prev.coins + 50,
        stars: prev.stars + 5,
        xp: nextXp,
        level: nextLevel,
        streak: nextStreak,
        lastPlayedDate: today,
        lastDailyCompletedAt: Date.now(),
      };
    });
  };

  // Update profile mascot & nickname
  const handleUpdateProfile = (name: string, avatar: string, dateOfBirth?: string) => {
    setProfile(prev => ({ ...prev, name, avatar, dateOfBirth: dateOfBirth ?? prev.dateOfBirth }));
  };

  // Reset profile completely
  const handleResetData = () => {
    const trimmed = profile.name?.trim().toLowerCase();
    const keysToRemove: string[] = ['kk_logged_in', 'kk_active_page', 'kkguess_profile_v4', 'kkguess_profile_v3'];
    if (trimmed) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(`kk_user_${trimmed}_`)) {
          keysToRemove.push(k);
        }
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    if (firebaseAuth) {
      signOut(firebaseAuth).catch(() => {});
    }
    setProfile({ ...DEFAULT_PROFILE });
    setPage('home');
  };

  return (
    <div className={`relative min-h-screen flex flex-col font-sans overflow-x-hidden select-none transition-colors duration-300 ${
      profile.darkMode ? 'bg-[#05070A] text-slate-100 theme-dark' : 'bg-slate-50 text-slate-900 theme-light'
    }`}>
      {/* Ambient backgrounds */}
      <div className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/10 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[160px] pointer-events-none z-0" />

      {/* Floating stars particle field */}
      <ParticleBackground />

      <main
        className={`relative z-10 flex-1 flex flex-col items-center w-full ${
          page === 'lobby' ? 'justify-start pt-2 sm:pt-4 pb-6' : 'justify-center py-4'
        }`}
      >
        {isBrowserBlocked ? (
          <motion.div
            key="blocked"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md mx-auto px-4 py-8"
          >
            <div className="p-8 rounded-3xl bg-slate-900 border border-rose-500/20 text-center flex flex-col gap-6 shadow-2xl animate-pulse-slow">
              <div>
                <Shield className="w-16 h-16 mx-auto text-rose-500 mb-4 animate-bounce" />
                <h2 className="text-2xl font-black text-white">Browser Blocked</h2>
                <p className="text-sm text-slate-400 mt-2">
                  Access to this app via <span className="font-extrabold text-indigo-400">{currentBrowser}</span> is restricted by Parent Controls.
                </p>
              </div>

              <div className="flex flex-col gap-4 border-t border-white/5 pt-6">
                <span className="text-xs font-black text-rose-400 uppercase tracking-widest">Parent Override</span>
                <input
                  type="password"
                  maxLength={4}
                  value={pinInput}
                  onChange={e => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter Parent PIN"
                  className={`w-full max-w-[180px] mx-auto px-4 py-3 rounded-2xl bg-black border text-white font-mono font-bold text-center text-xl focus:outline-none ${
                    pinError ? 'border-rose-500 animate-shake' : 'border-white/10 focus:border-rose-500'
                  }`}
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (pinInput === profile.parentPin) {
                      soundFx.playCorrect();
                      setTempBypassBrowserBlock(true);
                      setPinError(false);
                      setPinInput('');
                    } else {
                      soundFx.playHeartLoss();
                      setPinError(true);
                      setPinInput('');
                      setTimeout(() => setPinError(false), 800);
                    }
                  }}
                  className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase tracking-widest cursor-pointer shadow-lg shadow-rose-900/20"
                >
                  Unlock App
                </motion.button>
              </div>
            </div>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {page === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md mx-auto px-4 py-8"
              >
                <div className="relative p-8 rounded-[2rem] bg-slate-950/75 backdrop-blur-2xl border border-cyan-500/25 shadow-[0_24px_60px_-15px_rgba(6,182,212,0.28)] flex flex-col gap-6 overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-fuchsia-500 animate-gradient-x" />
                  <div className="text-center pt-1">
                    <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-300 via-cyan-300 to-fuchsia-400 animate-gradient-x">
                      KK MindForge
                    </h1>
                  </div>

                  <form onSubmit={handleLandingSubmit} className="flex flex-col gap-5 border-t border-cyan-500/15 pt-6">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-cyan-300/80 uppercase tracking-widest">
                        {t(profile.language, 'studentNameLabel')}
                      </label>
                      <input
                        type="text"
                        required
                        value={welcomeName}
                        onChange={e => setWelcomeName(e.target.value)}
                        placeholder={t(profile.language, 'studentNamePlaceholder')}
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/20 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 font-bold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-cyan-300/80 uppercase tracking-widest">
                        {t(profile.language, 'dobLabel')}
                      </label>
                      <input
                        type="date"
                        required
                        value={welcomeDob}
                        onChange={e => setWelcomeDob(e.target.value)}
                        onKeyDown={e => e.preventDefault()}
                        onClick={e => (e.currentTarget as HTMLInputElement).showPicker?.()}
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/20 text-white focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 font-bold cursor-pointer"
                      />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="w-full py-4 mt-2 rounded-2xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-teal-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-sm uppercase tracking-widest transition cursor-pointer shadow-lg shadow-cyan-500/25"
                    >
                      {t(profile.language, 'enterGameBtn')}
                    </motion.button>
                  </form>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-white/10" />
                    <span className="mx-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">or</span>
                    <div className="flex-grow border-t border-white/10" />
                  </div>

                  {googleAuthError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs text-center">
                      {googleAuthError}
                    </div>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="w-full py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm flex items-center justify-center gap-2.5 transition cursor-pointer shadow-lg"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </motion.button>

                  {/* Admin Portal & Guide Links */}
                  <div className="flex items-center justify-between gap-2 border-t border-white/5 pt-4 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick(500);
                        setPage('info');
                      }}
                      className="text-xs font-bold text-slate-400 hover:text-slate-200 transition cursor-pointer flex items-center gap-1"
                    >
                      📖 How to Play &amp; Privacy
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick(500);
                        setPage('admin');
                      }}
                      className="text-xs font-black text-indigo-400 hover:text-indigo-300 transition uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
                    >
                      🛠️ Admin Portal
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {page === 'lobby' && (
              <motion.div
                key="lobby"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <LobbyView
                  profile={profile}
                  onSelectPage={setPage}
                  onInstall={installPrompt ? handleInstall : undefined}
                  onLogout={() => {
                    localStorage.removeItem('kk_logged_in');
                    localStorage.removeItem('kk_active_page');
                    if (Capacitor.isNativePlatform()) {
                      FirebaseAuthentication.signOut().catch(() => {});
                    }
                    if (firebaseAuth) {
                      signOut(firebaseAuth).catch(() => {});
                    }
                    setPage('home');
                  }}
                />
              </motion.div>
            )}

            {page === 'number-guess' && (
              <motion.div
                key="number-guess"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                <NumberGuessMenu
                  highestLevel={profile.highestLevelUnlocked}
                  completedCategories={profile.completedCategories || []}
                  categoryProgress={profile.categoryProgress}
                  language={profile.language}
                  onStartGame={handleLaunchGuessGame}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'number-guess-game' && activeLevelConfig && (
              <motion.div
                key={`game-${activeLevelConfig.levelNumber}-${gameKey}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
              >
                <GameView
                  levelConfig={activeLevelConfig}
                  hintTokens={profile.hintTokens}
                  language={profile.language}
                  onUseHint={() =>
                    setProfile(p => ({ ...p, hintTokens: Math.max(0, (p.hintTokens ?? 0) - 1) }))
                  }
                  onResult={handleResult}
                  onNextLevel={handleNextLevel}
                  onRetry={handleRetry}
                  onHome={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'maths' && (
              <motion.div
                key="maths"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <MathsAcademy
                  onAddRewards={handleAddRewards}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'brain' && (
              <motion.div
                key="brain"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <BrainGames
                  onAddRewards={handleAddRewards}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'daily' && (
              <motion.div
                key="daily"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
              >
                <DailyChallenge
                  currentStreak={profile.streak}
                  lastDailyCompletedAt={profile.lastDailyCompletedAt}
                  onCompleteDaily={handleCompleteDailyChallenge}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'progress' && (
              <motion.div
                key="progress"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <ProgressView
                  stats={profile.progress}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'achievements' && (
              <motion.div
                key="achievements"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <AchievementsView
                  profile={profile}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
              >
                <ProfileView
                  profile={profile}
                  onUpdateProfile={handleUpdateProfile}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'parent' && (
              <motion.div
                key="parent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full"
              >
                <ParentModeView
                  profile={profile}
                  onUpdateLimit={limit => setProfile(p => ({ ...p, screenTimeLimitMinutes: limit }))}
                  onUpdatePin={pin => setProfile(p => ({ ...p, parentPin: pin }))}
                  onUpdateParentSettings={settings => setProfile(p => ({ ...p, ...settings }))}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
              >
                <SettingsView
                  profile={profile}
                  onUpdateSettings={settings => setProfile(p => ({ ...p, ...settings }))}
                  onResetData={handleResetData}
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'shop' && (
              <motion.div
                key="shop"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
              >
                <RewardsShopView
                  profile={profile}
                  onBuyAvatar={(emoji, cost) =>
                    setProfile(p => {
                      if (p.coins < cost) return p;
                      const unlocked = Array.from(new Set([...(p.unlockedAvatars || []), emoji]));
                      return {
                        ...p,
                        coins: p.coins - cost,
                        unlockedAvatars: unlocked,
                        avatar: emoji,
                      };
                    })
                  }
                  onEquipAvatar={emoji => setProfile(p => ({ ...p, avatar: emoji }))}
                  onBuyHints={(tokens, cost) =>
                    setProfile(p => {
                      if (p.coins < cost) return p;
                      return {
                        ...p,
                        coins: p.coins - cost,
                        hintTokens: (p.hintTokens ?? 0) + tokens,
                      };
                    })
                  }
                  onBack={() => setPage('lobby')}
                />
              </motion.div>
            )}

            {page === 'info' && (
              <motion.div
                key="info"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <InfoGuideView
                  language={profile.language}
                  onBack={() =>
                    setPage(localStorage.getItem('kk_logged_in') === 'true' ? 'lobby' : 'home')
                  }
                />
              </motion.div>
            )}

            {page === 'admin' && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
              >
                <AdminModeView
                  onBack={() =>
                    setPage(localStorage.getItem('kk_logged_in') === 'true' ? 'lobby' : 'home')
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>
    </div>
  );
}
