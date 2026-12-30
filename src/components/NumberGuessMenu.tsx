import React from 'react';
import { motion } from 'motion/react';
import { Timer, Heart, ShieldAlert, Award, Lock } from 'lucide-react';
import { LevelConfig } from '../types';
import { soundFx } from '../utils/audio';
import { AppLanguage, t } from '../utils/i18n';
import { buildCategoryLevelConfig, CATEGORY_CONFIG, GuessCategory } from '../utils/levelEngine';

interface NumberGuessMenuProps {
  highestLevel: number;
  completedCategories?: ('easy' | 'medium' | 'hard' | 'extreme')[];
  categoryProgress?: {
    easy: number;
    medium: number;
    hard: number;
    extreme: number;
  };
  language?: AppLanguage;
  onStartGame: (config: LevelConfig) => void;
  onBack: () => void;
}

export const NumberGuessMenu: React.FC<NumberGuessMenuProps> = ({
  highestLevel,
  completedCategories = [],
  categoryProgress = { easy: 0, medium: 0, hard: 0, extreme: 0 },
  language = 'en',
  onStartGame,
  onBack,
}) => {
  const launchPreset = (diff: GuessCategory) => {
    soundFx.playClick(600);
    const completedInCat = categoryProgress[diff] ?? 0;
    const nextLevel = Math.min(CATEGORY_CONFIG[diff].totalLevels, completedInCat + 1);
    onStartGame(buildCategoryLevelConfig(diff, nextLevel));
  };

  const claimedSet = new Set(completedCategories);
  const easyProg = categoryProgress.easy ?? 0;
  const mediumProg = categoryProgress.medium ?? 0;
  const hardProg = categoryProgress.hard ?? 0;
  const extremeProg = categoryProgress.extreme ?? 0;
  const easyDone = claimedSet.has('easy') || easyProg >= CATEGORY_CONFIG.easy.totalLevels;
  const mediumDone = claimedSet.has('medium') || mediumProg >= CATEGORY_CONFIG.medium.totalLevels;
  const hardDone = claimedSet.has('hard') || hardProg >= CATEGORY_CONFIG.hard.totalLevels;
  const extremeDone = claimedSet.has('extreme') || extremeProg >= CATEGORY_CONFIG.extreme.totalLevels;
  const remainingTwoUnlocked = easyDone && mediumDone;
  const totalBonusClaimed = claimedSet.size * 5;
  const allCategoriesDone = easyDone && mediumDone && hardDone && extremeDone;

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            soundFx.playClick(500);
            onBack();
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm transition cursor-pointer"
        >
          ← {t(language, 'mainMenu')}
        </button>
        <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
          🎯 {t(language, 'guessingHub')}
        </h2>
      </div>

      {/* Category Completion Bonus Banner */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <div className="font-black text-amber-300">🎁 {t(language, 'categoryBonusTitle')}</div>
          <div className="text-slate-300 mt-0.5">{t(language, 'categoryBonusSub')}</div>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-black/40 border border-amber-400/30 font-black text-amber-300">
          💡 {totalBonusClaimed} / 20
        </div>
      </div>

      {/* Level Progress Banner */}
      <div className="p-4 rounded-2xl bg-slate-900/70 backdrop-blur-md border border-cyan-500/20 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span className="text-slate-300">
          {t(language, 'completedLevel')}: <span className="text-emerald-400 font-black">{t(language, 'level')} {highestLevel}</span>
        </span>
        <button
          type="button"
          disabled={allCategoriesDone}
          onClick={() => {
            if (allCategoriesDone) return;
            const diff: 'easy' | 'medium' | 'hard' | 'extreme' =
              !easyDone ? 'easy' : !mediumDone ? 'medium' : !hardDone ? 'hard' : 'extreme';
            launchPreset(diff);
          }}
          className={`px-3.5 py-1.5 rounded-xl border font-black transition ${
            allCategoriesDone
              ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300 cursor-default'
              : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-400/30 text-cyan-300 cursor-pointer'
          }`}
        >
          {allCategoriesDone
            ? `✓ All Completed`
            : `${t(language, 'resumeNext')}: ${
                !easyDone
                  ? t(language, 'easy')
                  : !mediumDone
                  ? t(language, 'medium')
                  : !hardDone
                  ? t(language, 'hard')
                  : t(language, 'extreme')
              } →`}
        </button>
      </div>

      {/* Preset View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Easy */}
        <motion.div
          whileHover={!easyDone ? { scale: 1.02 } : undefined}
          onClick={() => !easyDone && launchPreset('easy')}
          className={`p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-slate-900/70 border border-emerald-500/20 transition flex flex-col gap-3 group relative overflow-hidden ${
            easyDone ? 'opacity-65 cursor-not-allowed' : 'hover:border-emerald-500/40 cursor-pointer'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {t(language, 'easy')} {easyDone ? '✓' : ''}
            </span>
            <Award className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">{t(language, 'kinderQuest')}</h3>
            <p className="text-xs text-slate-400 mt-1">
              {t(language, 'range')}: 1 - 50 • {t(language, 'level')} {easyProg} / 50
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-emerald-300 font-mono mt-1">
            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-emerald-500/30" /> 8 {t(language, 'hearts')}</span>
            <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> {t(language, 'infiniteTime')}</span>
          </div>
          <div className={`text-[11px] font-black px-2.5 py-1 rounded-lg w-fit border ${claimedSet.has('easy') ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-amber-500/10 border-amber-400/25 text-amber-300'}`}>
            {claimedSet.has('easy') ? `✓ ${t(language, 'claimed5Bulbs')}` : `🎁 ${t(language, 'completeFor5Bulbs')}`}
          </div>
        </motion.div>

        {/* Medium */}
        <motion.div
          whileHover={!mediumDone ? { scale: 1.02 } : undefined}
          onClick={() => !mediumDone && launchPreset('medium')}
          className={`p-5 rounded-2xl bg-gradient-to-br from-blue-950/40 to-slate-900/70 border border-blue-500/20 transition flex flex-col gap-3 group relative overflow-hidden ${
            mediumDone ? 'opacity-65 cursor-not-allowed' : 'hover:border-blue-500/40 cursor-pointer'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {t(language, 'medium')} {mediumDone ? '✓' : ''}
            </span>
            <Award className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">{t(language, 'adeptThinker')}</h3>
            <p className="text-xs text-slate-400 mt-1">
              {t(language, 'range')}: 1 - 250 • {t(language, 'level')} {mediumProg} / 250
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-blue-300 font-mono mt-1">
            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-blue-500/30" /> 6 {t(language, 'hearts')}</span>
            <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> {t(language, 'infiniteTime')}</span>
          </div>
          <div className={`text-[11px] font-black px-2.5 py-1 rounded-lg w-fit border ${claimedSet.has('medium') ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-amber-500/10 border-amber-400/25 text-amber-300'}`}>
            {claimedSet.has('medium') ? `✓ ${t(language, 'claimed5Bulbs')}` : `🎁 ${t(language, 'completeFor5Bulbs')}`}
          </div>
        </motion.div>

        {/* Hard */}
        <motion.div
          whileHover={remainingTwoUnlocked && !hardDone ? { scale: 1.02 } : undefined}
          onClick={() => remainingTwoUnlocked && !hardDone && launchPreset('hard')}
          className={`p-5 rounded-2xl bg-gradient-to-br from-purple-950/40 to-slate-900/70 border border-purple-500/20 transition flex flex-col gap-3 group relative overflow-hidden ${
            !remainingTwoUnlocked
              ? 'opacity-50 cursor-not-allowed grayscale'
              : hardDone
              ? 'opacity-65 cursor-not-allowed'
              : 'hover:border-purple-500/40 cursor-pointer'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-purple-500/20 text-purple-300 border border-purple-500/30">
              {t(language, 'hard')} {!remainingTwoUnlocked ? '🔒' : hardDone ? '✓' : ''}
            </span>
            {!remainingTwoUnlocked ? <Lock className="w-5 h-5 text-slate-400" /> : <Award className="w-5 h-5 text-purple-400" />}
          </div>
          <div>
            <h3 className="text-lg font-black text-white">{t(language, 'logicianQuest')}</h3>
            <p className="text-xs text-slate-400 mt-1">
              {t(language, 'range')}: 1 - 1000 • {t(language, 'level')} {hardProg} / 1000
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-purple-300 font-mono mt-1">
            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-purple-500/30" /> 5 {t(language, 'hearts')}</span>
            <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> {t(language, 'infiniteTime')}</span>
          </div>
          <div className={`text-[11px] font-black px-2.5 py-1 rounded-lg w-fit border ${claimedSet.has('hard') ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-amber-500/10 border-amber-400/25 text-amber-300'}`}>
            {claimedSet.has('hard') ? `✓ ${t(language, 'claimed5Bulbs')}` : `🎁 ${t(language, 'completeFor5Bulbs')}`}
          </div>
        </motion.div>

        {/* Extreme */}
        <motion.div
          whileHover={remainingTwoUnlocked && !extremeDone ? { scale: 1.02 } : undefined}
          onClick={() => remainingTwoUnlocked && !extremeDone && launchPreset('extreme')}
          className={`p-5 rounded-2xl bg-gradient-to-br from-rose-950/40 to-slate-900/70 border border-rose-500/20 transition flex flex-col gap-3 group relative overflow-hidden ${
            !remainingTwoUnlocked
              ? 'opacity-50 cursor-not-allowed grayscale'
              : extremeDone
              ? 'opacity-65 cursor-not-allowed'
              : 'hover:border-rose-500/40 cursor-pointer'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="flex items-center justify-between gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-500/30 ${remainingTwoUnlocked && !extremeDone ? 'animate-pulse' : ''}`}>
              {t(language, 'extreme')} {!remainingTwoUnlocked ? '🔒' : extremeDone ? '✓' : ''}
            </span>
            {!remainingTwoUnlocked ? <Lock className="w-5 h-5 text-slate-400" /> : <ShieldAlert className={`w-5 h-5 text-rose-400 ${!extremeDone ? 'animate-bounce' : ''}`} />}
          </div>
          <div>
            <h3 className="text-lg font-black text-white">{t(language, 'mindBreaker')}</h3>
            <p className="text-xs text-slate-400 mt-1">
              {t(language, 'range')}: 1 - 5000 • {t(language, 'level')} {extremeProg} / 5000
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-rose-300 font-mono mt-1">
            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-rose-500/30" /> 5 {t(language, 'hearts')}</span>
            <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> 45 {t(language, 'seconds')}</span>
          </div>
          <div className={`text-[11px] font-black px-2.5 py-1 rounded-lg w-fit border ${claimedSet.has('extreme') ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-amber-500/10 border-amber-400/25 text-amber-300'}`}>
            {claimedSet.has('extreme') ? `✓ ${t(language, 'claimed5Bulbs')}` : `🎁 ${t(language, 'completeFor5Bulbs')}`}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
