/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayerProfile, LevelConfig } from './types';
import { loadProfile, saveProfile } from './utils/storage';
import { generateLevelConfig } from './utils/levelEngine';

import { ParticleBackground } from './components/ParticleBackground';
import { LobbyView } from './components/LobbyView';
import { GameView } from './components/GameView';

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(loadProfile);
  const [page, setPage] = useState<'home' | 'game'>('home');
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [levelConfig, setLevelConfig] = useState<LevelConfig>(() => generateLevelConfig(1));
  const [gameKey, setGameKey] = useState<number>(0);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);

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

  // Persist profile
  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  // ENTER → start current level with a fresh mystery number
  const handleEnter = () => {
    const lvl = profile.highestLevelUnlocked;
    setActiveLevel(lvl);
    setLevelConfig(generateLevelConfig(lvl));
    setGameKey(k => k + 1);
    setPage('game');
  };

  // Record win/loss: unlock next level sequentially
  const handleResult = (won: boolean) => {
    setProfile(prev => ({
      ...prev,
      wins: prev.wins + (won ? 1 : 0),
      losses: prev.losses + (won ? 0 : 1),
      highestLevelUnlocked:
        won && activeLevel === prev.highestLevelUnlocked
          ? Math.min(10000, prev.highestLevelUnlocked + 1)
          : prev.highestLevelUnlocked,
    }));
  };

  const handleNextLevel = () => {
    const next = Math.min(10000, activeLevel + 1);
    setActiveLevel(next);
    setLevelConfig(generateLevelConfig(next));
    setGameKey(k => k + 1);
  };

  const handleRetry = () => {
    // Fresh mystery number for the same level
    setLevelConfig(generateLevelConfig(activeLevel));
    setGameKey(k => k + 1);
  };

  return (
    <div className="relative min-h-screen bg-[#05070A] text-slate-100 flex flex-col font-sans overflow-x-hidden selection:bg-blue-600 selection:text-white">
      {/* Ambient glow */}
      <div className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/15 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/15 rounded-full blur-[160px] pointer-events-none z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#05070A_80%)] pointer-events-none z-0" />

      {/* Floating particle canvas */}
      <ParticleBackground />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center w-full">
        <AnimatePresence mode="wait">
          {page === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full"
            >
              <LobbyView profile={profile} onPlayCurrentLevel={handleEnter} onInstall={installPrompt ? handleInstall : undefined} />
            </motion.div>
          )}

          {page === 'game' && (
            <motion.div
              key={`game-${activeLevel}-${gameKey}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="w-full"
            >
              <GameView
                levelConfig={levelConfig}
                onResult={handleResult}
                onNextLevel={handleNextLevel}
                onRetry={handleRetry}
                onHome={() => setPage('home')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
