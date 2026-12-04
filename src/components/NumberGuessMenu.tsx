import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Target, Timer, Heart, ShieldAlert, Award, Lock } from 'lucide-react';
import { LevelConfig } from '../types';
import { soundFx } from '../utils/audio';

interface NumberGuessMenuProps {
  highestLevel: number;
  onStartGame: (config: LevelConfig) => void;
  onBack: () => void;
}

export const NumberGuessMenu: React.FC<NumberGuessMenuProps> = ({
  highestLevel,
  onStartGame,
  onBack,
}) => {
  const launchPreset = (diff: 'easy' | 'medium' | 'hard' | 'extreme') => {
    soundFx.playClick(600);
    let config: LevelConfig;
    
    if (diff === 'easy') {
      config = {
        levelNumber: 1,
        minRange: 1,
        maxRange: 50,
        targetNumber: Math.floor(Math.random() * 50) + 1,
        maxHearts: 8,
        isBoss: false,
      };
    } else if (diff === 'medium') {
      config = {
        levelNumber: 2,
        minRange: 1,
        maxRange: 250,
        targetNumber: Math.floor(Math.random() * 250) + 1,
        maxHearts: 6,
        isBoss: false,
      };
    } else if (diff === 'hard') {
      config = {
        levelNumber: 3,
        minRange: 1,
        maxRange: 1000,
        targetNumber: Math.floor(Math.random() * 1000) + 1,
        maxHearts: 5,
        isBoss: false,
      };
    } else {
      config = {
        levelNumber: 4,
        minRange: 1,
        maxRange: 5000,
        targetNumber: Math.floor(Math.random() * 5000) + 1,
        maxHearts: 5,
        isBoss: true,
        timerSeconds: 45,
      };
    }
    onStartGame(config);
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            soundFx.playClick(500);
            onBack();
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm transition cursor-pointer"
        >
          ← Main Menu
        </button>
        <h2 className="text-2xl font-black bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
          🎯 Guessing Hub
        </h2>
      </div>

      {/* Level Progress Banner */}
      <div className="p-4 rounded-2xl bg-slate-900/70 backdrop-blur-md border border-cyan-500/20 flex items-center justify-between text-xs font-bold">
        <span className="text-slate-300">
          Completed Level: <span className="text-emerald-400 font-black">Level {highestLevel}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            const nextLevel = highestLevel + 1;
            const diff: 'easy' | 'medium' | 'hard' | 'extreme' =
              nextLevel <= 1 ? 'easy' : nextLevel === 2 ? 'medium' : nextLevel === 3 ? 'hard' : 'extreme';
            launchPreset(diff);
          }}
          className="px-3.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-300 font-black transition cursor-pointer"
        >
          Resume Next: Level {highestLevel + 1} →
        </button>
      </div>

      {/* Preset View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Easy */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            onClick={() => launchPreset('easy')}
            className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-slate-900/70 border border-emerald-500/20 hover:border-emerald-500/40 transition cursor-pointer flex flex-col gap-3 group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                EASY
              </span>
              <Award className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Kinder Quest</h3>
              <p className="text-xs text-slate-400 mt-1">Range: 1 to 50</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-emerald-300 font-mono mt-2">
              <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-emerald-500/30" /> 8 Hearts</span>
              <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> Infinite Time</span>
            </div>
          </motion.div>

          {/* Medium */}
          <motion.div
            whileHover={highestLevel >= 1 ? { scale: 1.02 } : undefined}
            onClick={() => highestLevel >= 1 && launchPreset('medium')}
            className={`p-5 rounded-2xl bg-gradient-to-br from-blue-950/40 to-slate-900/70 border border-blue-500/20 transition flex flex-col gap-3 group relative overflow-hidden ${
              highestLevel >= 1 ? 'hover:border-blue-500/40 cursor-pointer' : 'opacity-50 cursor-not-allowed grayscale'
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-500/20 text-blue-300 border border-blue-500/30">
                MEDIUM {highestLevel < 1 ? '🔒' : highestLevel >= 2 ? '✓' : ''}
              </span>
              {highestLevel < 1 ? <Lock className="w-5 h-5 text-slate-400" /> : <Award className="w-5 h-5 text-blue-400" />}
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Adept Thinker</h3>
              <p className="text-xs text-slate-400 mt-1">Range: 1 to 250</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-blue-300 font-mono mt-2">
              <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-blue-500/30" /> 6 Hearts</span>
              <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> Infinite Time</span>
            </div>
          </motion.div>

          {/* Hard */}
          <motion.div
            whileHover={highestLevel >= 2 ? { scale: 1.02 } : undefined}
            onClick={() => highestLevel >= 2 && launchPreset('hard')}
            className={`p-5 rounded-2xl bg-gradient-to-br from-purple-950/40 to-slate-900/70 border border-purple-500/20 transition flex flex-col gap-3 group relative overflow-hidden ${
              highestLevel >= 2 ? 'hover:border-purple-500/40 cursor-pointer' : 'opacity-50 cursor-not-allowed grayscale'
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-purple-500/20 text-purple-300 border border-purple-500/30">
                HARD {highestLevel < 2 ? '🔒' : highestLevel >= 3 ? '✓' : ''}
              </span>
              {highestLevel < 2 ? <Lock className="w-5 h-5 text-slate-400" /> : <Award className="w-5 h-5 text-purple-400" />}
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Logician Quest</h3>
              <p className="text-xs text-slate-400 mt-1">Range: 1 to 1000</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-purple-300 font-mono mt-2">
              <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-purple-500/30" /> 5 Hearts</span>
              <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> Infinite Time</span>
            </div>
          </motion.div>

          {/* Extreme */}
          <motion.div
            whileHover={highestLevel >= 3 ? { scale: 1.02 } : undefined}
            onClick={() => highestLevel >= 3 && launchPreset('extreme')}
            className={`p-5 rounded-2xl bg-gradient-to-br from-rose-950/40 to-slate-900/70 border border-rose-500/20 transition flex flex-col gap-3 group relative overflow-hidden ${
              highestLevel >= 3 ? 'hover:border-rose-500/40 cursor-pointer' : 'opacity-50 cursor-not-allowed grayscale'
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
            <div className="flex items-center justify-between">
              <span className={`px-3 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-500/30 ${highestLevel >= 3 ? 'animate-pulse' : ''}`}>
                EXTREME {highestLevel < 3 ? '🔒' : highestLevel >= 4 ? '✓' : ''}
              </span>
              {highestLevel < 3 ? <Lock className="w-5 h-5 text-slate-400" /> : <ShieldAlert className="w-5 h-5 text-rose-400 animate-bounce" />}
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Mind Breaker</h3>
              <p className="text-xs text-slate-400 mt-1">Range: 1 to 5000</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-rose-300 font-mono mt-2">
              <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-rose-500/30" /> 5 Hearts</span>
              <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> 45 Seconds</span>
            </div>
          </motion.div>
        </div>
    </div>
  );
};
