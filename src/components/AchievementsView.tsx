import React from 'react';
import { motion } from 'motion/react';
import { Award, Lock, ShieldCheck, Star, Zap } from 'lucide-react';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';

interface AchievementsViewProps {
  profile: PlayerProfile;
  onBack: () => void;
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  conditionDesc: string;
}

export const ACHIEVEMENTS_LIST: Achievement[] = [
  { id: 'first-win', name: '🎯 First Steps', desc: 'Crack your very first mystery number!', icon: '🎈', conditionDesc: 'Win 1 number guess game' },
  { id: 'boss-slayer', name: '👑 Boss Slayer', desc: 'Conquer a tricky boss level with zero errors.', icon: '🏆', conditionDesc: 'Conquer a level divisible by 25' },
  { id: 'math-novice', name: '🧮 Calculator', desc: 'Answer 5 math academy questions correctly.', icon: '✍️', conditionDesc: '5 math questions solved' },
  { id: 'math-expert', name: '🧠 Einstein Core', desc: 'Solve 25 maths academy questions.', icon: '💡', conditionDesc: '25 math questions solved' },
  { id: 'streak-3', name: '🔥 Dedicated', desc: 'Keep a daily learning streak of 3 days.', icon: '⚡', conditionDesc: '3 day daily streak' },
  { id: 'coin-100', name: '💰 Coin Collector', desc: 'Amass over 100 gold coins!', icon: '✨', conditionDesc: 'Hold 100 coins' },
];

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  profile,
  onBack,
}) => {
  // Compute unlocked states dynamically to ensure correctness
  const unlockedIds: string[] = [];
  
  if (profile.wins > 0) unlockedIds.push('first-win');
  if (profile.highestLevelUnlocked > 25) unlockedIds.push('boss-slayer');
  if (profile.progress.correctAnswers >= 5) unlockedIds.push('math-novice');
  if (profile.progress.correctAnswers >= 25) unlockedIds.push('math-expert');
  if (profile.streak >= 3) unlockedIds.push('streak-3');
  if (profile.coins >= 100) unlockedIds.push('coin-100');

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            soundFx.playClick(500);
            onBack();
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm cursor-pointer"
        >
          ← Dashboard
        </button>
        <h2 className="text-2xl font-black text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-amber-400" /> Trophies & Badges
        </h2>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {ACHIEVEMENTS_LIST.map(ach => {
          const isUnlocked = unlockedIds.includes(ach.id);
          
          return (
            <motion.div
              key={ach.id}
              whileHover={isUnlocked ? { scale: 1.02 } : {}}
              className={`p-5 rounded-2xl border transition-all flex items-start gap-4 relative overflow-hidden ${
                isUnlocked
                  ? 'bg-gradient-to-br from-slate-900 to-slate-950 border-amber-500/20 shadow-md'
                  : 'bg-slate-900/30 border-white/5 opacity-55'
              }`}
            >
              {/* Unlocked glow */}
              {isUnlocked && (
                <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
              )}

              <div className="text-4xl p-2.5 rounded-xl bg-black/40 border border-white/10">
                {isUnlocked ? ach.icon : '🔒'}
              </div>

              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 justify-between">
                  <h3 className={`text-base font-black ${isUnlocked ? 'text-white' : 'text-slate-500'}`}>
                    {ach.name}
                  </h3>
                  {isUnlocked && (
                    <span className="text-[10px] font-black text-amber-400 uppercase bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      Unlocked
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {ach.desc}
                </p>
                <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mt-1">
                  Req: {ach.conditionDesc}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
export default AchievementsView;
