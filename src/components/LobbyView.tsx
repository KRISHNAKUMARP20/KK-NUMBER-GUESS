import React from 'react';
import { motion } from 'motion/react';
import { Download, Target, Star, Coins, User, BarChart2, Shield, Settings, Brain, Award, Calendar } from 'lucide-react';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';

interface LobbyViewProps {
  profile: PlayerProfile;
  onSelectPage: (page: 'number-guess' | 'maths' | 'brain' | 'daily' | 'achievements' | 'progress' | 'profile' | 'parent' | 'settings') => void;
  onInstall?: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  profile,
  onSelectPage,
  onInstall,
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
      icon: <Target className="w-8 h-8 text-blue-400" />,
      color: 'from-blue-600/20 to-blue-900/30 border-blue-500/20 hover:border-blue-400',
    },
    {
      id: 'maths' as const,
      title: 'Maths Academy',
      desc: 'Quizzes on 20+ topics!',
      icon: <Award className="w-8 h-8 text-emerald-400" />,
      color: 'from-emerald-600/20 to-emerald-900/30 border-emerald-500/20 hover:border-emerald-400',
    },
    {
      id: 'brain' as const,
      title: 'Brain Games',
      desc: 'Cognitive memory, sequence tests',
      icon: <Brain className="w-8 h-8 text-purple-400" />,
      color: 'from-purple-600/20 to-purple-900/30 border-purple-500/20 hover:border-purple-400',
    },
    {
      id: 'daily' as const,
      title: 'Daily Challenge',
      desc: 'Earn special gold badges!',
      icon: <Calendar className="w-8 h-8 text-amber-400" />,
      color: 'from-amber-600/20 to-amber-900/30 border-amber-500/20 hover:border-amber-400',
    },
    {
      id: 'progress' as const,
      title: 'Overall Progress',
      desc: 'Accuracy, speed & reports',
      icon: <BarChart2 className="w-8 h-8 text-indigo-400" />,
      color: 'from-indigo-600/20 to-indigo-900/30 border-indigo-500/20 hover:border-indigo-400',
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
          🧠 MINDQUEST ACADEMY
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
        <div className="flex items-center gap-3">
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
        </div>
      </motion.div>

      {/* Hero Welcome banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 border border-white/15 p-6 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div>
          <h2 className="text-2xl font-black text-white leading-tight">Welcome, Explorer!</h2>
          <p className="text-xs text-indigo-100 max-w-sm mt-1 leading-relaxed">
            Ready to train your brain? Solve math quests, guess mystery numbers, and collect cool badges!
          </p>
        </div>
        
        {onInstall && (
          <button
            onClick={onInstall}
            className="px-5 py-2.5 rounded-xl bg-white text-indigo-900 font-extrabold text-xs uppercase tracking-widest shadow-lg hover:bg-indigo-50 transition cursor-pointer"
          >
            Install App
          </button>
        )}
      </div>

      {/* Main Dash Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {CARD_ITEMS.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => launchPage(item.id)}
            className={`p-5 rounded-3xl bg-gradient-to-br border hover:shadow-lg transition cursor-pointer flex flex-col gap-4 relative overflow-hidden group ${item.color}`}
          >
            <div className="p-3 bg-black/20 rounded-2xl border border-white/10 w-fit">
              {item.icon}
            </div>
            <div>
              <h3 className="text-base font-black text-white leading-tight">{item.title}</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

    </div>
  );
};
export default LobbyView;
