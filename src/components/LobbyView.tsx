import React from 'react';
import { motion } from 'motion/react';
import { Download, Target, Star, Coins, User, BarChart2, Shield, Settings, Brain, Award, Calendar, LogOut } from 'lucide-react';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';

import { ShoppingBag, BookOpen } from 'lucide-react';

interface LobbyViewProps {
  profile: PlayerProfile;
  onSelectPage: (page: 'number-guess' | 'maths' | 'brain' | 'daily' | 'achievements' | 'progress' | 'profile' | 'parent' | 'settings' | 'shop' | 'info') => void;
  onInstall?: () => void;
  onLogout?: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  profile,
  onSelectPage,
  onInstall,
  onLogout,
}) => {
  const launchPage = (pageName: Parameters<LobbyViewProps['onSelectPage']>[0]) => {
    soundFx.playClick(600);
    onSelectPage(pageName);
  };

  const CARD_ITEMS = [
    {
      id: 'number-guess' as const,
      title: 'Number Guess',
      desc: 'Guess the hidden code!',
      icon: <Target className="w-8 h-8 text-cyan-300" />,
      color: 'from-cyan-500/20 via-slate-900/80 to-slate-950/90 border-cyan-400/30 hover:border-cyan-300',
    },
    {
      id: 'maths' as const,
      title: 'Maths Academy',
      desc: 'Quizzes on 20+ topics!',
      icon: <Award className="w-8 h-8 text-emerald-300" />,
      color: 'from-emerald-500/20 via-slate-900/80 to-slate-950/90 border-emerald-400/30 hover:border-emerald-300',
    },
    {
      id: 'brain' as const,
      title: 'Brain Games',
      desc: 'Cognitive memory, sequence tests',
      icon: <Brain className="w-8 h-8 text-fuchsia-300" />,
      color: 'from-fuchsia-500/20 via-slate-900/80 to-slate-950/90 border-fuchsia-400/30 hover:border-fuchsia-300',
    },
    {
      id: 'daily' as const,
      title: 'Daily Challenge',
      desc: 'Earn special gold badges!',
      icon: <Calendar className="w-8 h-8 text-amber-300" />,
      color: 'from-amber-500/20 via-slate-900/80 to-slate-950/90 border-amber-400/30 hover:border-amber-300',
    },
    {
      id: 'progress' as const,
      title: 'Overall Progress',
      desc: 'Accuracy, speed & reports',
      icon: <BarChart2 className="w-8 h-8 text-sky-300" />,
      color: 'from-sky-500/20 via-slate-900/80 to-slate-950/90 border-sky-400/30 hover:border-sky-300',
    },
    {
      id: 'achievements' as const,
      title: 'Achievements',
      desc: 'Badges & trophy cabinet',
      icon: <Award className="w-8 h-8 text-yellow-400" />,
      color: 'from-yellow-600/20 to-yellow-900/30 border-yellow-500/20 hover:border-yellow-400',
    },
    {
      id: 'profile' as const,
      title: 'Mascot Profile',
      desc: 'Select nickname & mascot',
      icon: <User className="w-8 h-8 text-teal-400" />,
      color: 'from-teal-600/20 to-teal-900/30 border-teal-500/20 hover:border-teal-400',
    },
    {
      id: 'parent' as const,
      title: 'Parent Mode',
      desc: 'Analytics & screen limits',
      icon: <Shield className="w-8 h-8 text-rose-400" />,
      color: 'from-rose-600/20 to-rose-900/30 border-rose-500/20 hover:border-rose-400',
    },
    {
      id: 'settings' as const,
      title: 'App Settings',
      desc: 'Sound & language options',
      icon: <Settings className="w-8 h-8 text-slate-400" />,
      color: 'from-slate-600/20 to-slate-900/30 border-slate-500/20 hover:border-slate-400',
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 flex flex-col gap-6">
      
      {/* App Branding Title */}
      <div className="text-center py-2">
        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-4xl sm:text-5xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 select-none drop-shadow-md"
        >
          🧠 KK MINDFORGE
        </motion.h1>
        <p className="text-slate-400 text-xs sm:text-sm font-bold uppercase tracking-widest mt-1">
          Interactive Math & Logic Challenges for Kids
        </p>
      </div>

      {/* Top Profile Summary Bar */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl bg-slate-950/80 border border-white/10 shadow-xl backdrop-blur-md"
      >
        <div className="flex items-center gap-3">
          <div className="text-3xl p-1 bg-white/5 rounded-full border border-white/10 w-11 h-11 flex items-center justify-center">
            {profile.avatar}
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5 leading-none">
              {profile.name}
            </h3>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest leading-none">
              Level {profile.level} Learner
            </span>
          </div>
        </div>

        {/* Currency/Streak tracker */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1 bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5 text-xs font-black text-amber-300" title="Hint Tokens">
            💡 {profile.hintTokens ?? 0}
          </div>
          <div className="flex items-center gap-1 bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5 text-xs font-black text-yellow-400">
            <Coins className="w-4 h-4" /> {profile.coins}
          </div>
          <div className="flex items-center gap-1 bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5 text-xs font-black text-amber-400">
            <Star className="w-4 h-4 fill-amber-500/10" /> {profile.stars}
          </div>
          {profile.streak > 0 && (
            <div className="flex items-center gap-1 bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5 text-xs font-black text-orange-400">
              ⚡ {profile.streak}d
            </div>
          )}
          {onLogout && (
            <button
              type="button"
              onClick={() => {
                soundFx.playClick(500);
                onLogout();
              }}
              className="flex items-center gap-1.5 bg-rose-500/15 hover:bg-rose-500/25 px-3 py-1.5 rounded-xl border border-rose-500/30 text-xs font-black text-rose-300 transition cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          )}
        </div>
      </motion.div>

      {/* Main Dash Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {CARD_ITEMS.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: idx * 0.05, type: 'spring', stiffness: 260, damping: 20 }}
            whileHover={{ scale: 1.04, y: -6, rotate: 0.5 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => launchPage(item.id)}
            className={`p-5 rounded-3xl bg-gradient-to-br backdrop-blur-xl border hover:shadow-2xl hover:shadow-cyan-500/15 transition-all duration-300 cursor-pointer flex flex-col gap-4 relative overflow-hidden group ${item.color}`}
          >
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors pointer-events-none" />
            <div className="p-3 bg-black/25 rounded-2xl border border-white/10 w-fit group-hover:scale-110 transition-transform duration-300">
              {item.icon}
            </div>
            <div>
              <h3 className="text-base font-black text-white leading-tight">{item.title}</h3>
              <p className="text-xs text-slate-300/90 mt-1 leading-relaxed">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Rewards Shop & Player Guide Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.div
          whileHover={{ scale: 1.02, y: -3 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => launchPage('shop')}
          className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-yellow-500/15 backdrop-blur-xl border border-amber-400/30 hover:shadow-xl hover:shadow-amber-500/10 transition-all cursor-pointer flex items-center gap-4 group"
        >
          <div className="p-3 bg-black/30 rounded-2xl border border-amber-400/30 text-amber-300 group-hover:scale-110 transition-transform">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-black text-white leading-tight">Rewards Shop</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Spend {profile.coins} Coins on Hero Mascots &amp; Hint Tokens ({profile.hintTokens ?? 0} in bag)
            </p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02, y: -3 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => launchPage('info')}
          className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-teal-500/20 via-emerald-500/10 to-cyan-500/15 backdrop-blur-xl border border-teal-400/30 hover:shadow-xl hover:shadow-teal-500/10 transition-all cursor-pointer flex items-center gap-4 group"
        >
          <div className="p-3 bg-black/30 rounded-2xl border border-teal-400/30 text-teal-300 group-hover:scale-110 transition-transform">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-black text-white leading-tight">How to Play &amp; Privacy</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Game Rules, Hint Guide, Parent PIN &amp; Privacy Policy
            </p>
          </div>
        </motion.div>
      </div>

    </div>
  );
};
export default LobbyView;
