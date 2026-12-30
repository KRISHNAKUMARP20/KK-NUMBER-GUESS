import React from 'react';
import { motion } from 'motion/react';
import {
  Target,
  Star,
  Coins,
  User,
  BarChart2,
  Settings,
  Brain,
  Award,
  Calendar,
  LogOut,
  ShoppingBag,
  BookOpen,
  Play,
  Sparkles,
} from 'lucide-react';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';
import { t } from '../utils/i18n';

interface LobbyViewProps {
  profile: PlayerProfile;
  onSelectPage: (
    page:
      | 'number-guess'
      | 'maths'
      | 'brain'
      | 'daily'
      | 'achievements'
      | 'progress'
      | 'profile'
      | 'settings'
      | 'shop'
      | 'info'
  ) => void;
  onInstall?: () => void;
  onLogout?: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  profile,
  onSelectPage,
  onLogout,
}) => {
  const launchPage = (pageName: Parameters<LobbyViewProps['onSelectPage']>[0]) => {
    soundFx.playClick(600);
    onSelectPage(pageName);
  };

  const xpNeeded = Math.max(100, profile.level * 100);
  const xpPercent = Math.min(100, Math.round((profile.xp / xpNeeded) * 100));

  const lang = profile.language;
  const completedCats = new Set(profile.completedCategories || []);
  const catProg = profile.categoryProgress || { easy: 0, medium: 0, hard: 0, extreme: 0 };
  const bothStarterDone =
    (completedCats.has('easy') || catProg.easy >= 50) &&
    (completedCats.has('medium') || catProg.medium >= 250);
  const tierPreview: {
    id: 'easy' | 'medium' | 'hard' | 'extreme';
    labelKey: string;
    unlocked: boolean;
    doneCount: number;
    totalCount: number;
  }[] = [
    { id: 'easy', labelKey: 'easy', unlocked: true, doneCount: catProg.easy ?? 0, totalCount: 50 },
    { id: 'medium', labelKey: 'medium', unlocked: true, doneCount: catProg.medium ?? 0, totalCount: 250 },
    { id: 'hard', labelKey: 'hard', unlocked: bothStarterDone, doneCount: catProg.hard ?? 0, totalCount: 1000 },
    { id: 'extreme', labelKey: 'extreme', unlocked: bothStarterDone, doneCount: catProg.extreme ?? 0, totalCount: 5000 },
  ];

  const CORE_MODES = [
    {
      id: 'maths' as const,
      title: t(lang, 'mathsAcademy'),
      desc: t(lang, 'mathsDesc'),
      levelInfo: t(lang, 'mathsLevelsLabel'),
      badge: t(lang, 'practice'),
      icon: <Award className="w-7 h-7 text-emerald-300" />,
      style:
        'from-emerald-500/20 via-slate-900/90 to-slate-950 border-emerald-400/30 hover:border-emerald-300/70',
      badgeStyle: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    },
    {
      id: 'brain' as const,
      title: t(lang, 'brainGames'),
      desc: t(lang, 'brainDesc'),
      levelInfo: t(lang, 'brainLevelsLabel'),
      badge: t(lang, 'reflex'),
      icon: <Brain className="w-7 h-7 text-fuchsia-300" />,
      style:
        'from-fuchsia-500/20 via-slate-900/90 to-slate-950 border-fuchsia-400/30 hover:border-fuchsia-300/70',
      badgeStyle: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30',
    },
    {
      id: 'daily' as const,
      title: t(lang, 'dailyChallenge'),
      desc: t(lang, 'dailyDesc'),
      levelInfo: t(lang, 'dailyLevelsLabel'),
      badge: t(lang, 'bonus'),
      icon: <Calendar className="w-7 h-7 text-amber-300" />,
      style:
        'from-amber-500/20 via-slate-900/90 to-slate-950 border-amber-400/30 hover:border-amber-300/70',
      badgeStyle: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    },
  ];

  const DOCK_ITEMS = [
    {
      id: 'shop' as const,
      label: t(lang, 'rewardsShop'),
      sub: t(lang, 'shopSub'),
      icon: <ShoppingBag className="w-5 h-5 text-amber-300" />,
      accent: 'hover:border-amber-400/50 bg-amber-500/10 border-amber-400/25',
    },
    {
      id: 'progress' as const,
      label: t(lang, 'progress'),
      sub: t(lang, 'progressSub'),
      icon: <BarChart2 className="w-5 h-5 text-sky-300" />,
      accent: 'hover:border-sky-400/50 bg-sky-500/10 border-sky-400/25',
    },
    {
      id: 'achievements' as const,
      label: t(lang, 'trophies'),
      sub: t(lang, 'trophiesSub'),
      icon: <Award className="w-5 h-5 text-yellow-300" />,
      accent: 'hover:border-yellow-400/50 bg-yellow-500/10 border-yellow-400/25',
    },
    {
      id: 'info' as const,
      label: t(lang, 'howToPlay'),
      sub: t(lang, 'guideSub'),
      icon: <BookOpen className="w-5 h-5 text-teal-300" />,
      accent: 'hover:border-teal-400/50 bg-teal-500/10 border-teal-400/25',
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100dvh-2rem)] flex flex-col justify-between gap-5 py-1 sm:py-3">
      {/* Top Full-Width Game HUD */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-3 p-3.5 sm:px-5 sm:py-3.5 rounded-3xl bg-slate-950/85 border border-white/10 shadow-xl backdrop-blur-xl"
      >
        <div className="flex items-center justify-between gap-3">
          {/* Player Badge */}
          <button
            type="button"
            onClick={() => launchPage('profile')}
            className="flex items-center gap-3 text-left group cursor-pointer min-w-0"
            title="Edit Mascot & Profile"
          >
            <div className="relative text-2xl sm:text-3xl bg-white/5 group-hover:bg-white/10 rounded-2xl border border-white/15 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center shrink-0 transition">
              {profile.avatar}
              <span className="absolute -bottom-1 -right-1 px-1.5 rounded-md bg-indigo-600 text-[9px] font-black text-white border border-slate-950">
                {profile.level}
              </span>
            </div>
            <div className="min-w-0">
              <div className="font-black text-sm sm:text-base text-white truncate flex items-center gap-1.5">
                <span className="truncate">{profile.name || 'Player'}</span>
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0 opacity-0 group-hover:opacity-100 transition" />
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-24 sm:w-28 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 transition-all duration-300"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-400 shrink-0">
                  Lv.{profile.level}
                </span>
              </div>
            </div>
          </button>

          {/* Mobile Top-Right Controls */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => launchPage('settings')}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 transition cursor-pointer"
              title="Settings"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick(500);
                  onLogout();
                }}
                className="p-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 transition cursor-pointer"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Resource Strip (Centered on Desktop, Full-Width on Mobile) */}
        <div
          className={`grid gap-2 pt-2.5 border-t border-white/10 md:pt-0 md:border-t-0 md:flex md:items-center md:gap-2.5 ${
            profile.streak > 0 ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 bg-black/50 px-3 py-2 rounded-xl border border-white/10 text-xs font-black text-amber-300">
            <span>💡</span>
            <span>{profile.hintTokens ?? 0}</span>
            <span className="text-[10px] font-bold text-slate-400">{t(lang, 'hints')}</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 bg-black/50 px-3 py-2 rounded-xl border border-white/10 text-xs font-black text-yellow-400">
            <Coins className="w-3.5 h-3.5 shrink-0" />
            <span>{profile.coins}</span>
            <span className="text-[10px] font-bold text-slate-400">{t(lang, 'coins')}</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 bg-black/50 px-3 py-2 rounded-xl border border-white/10 text-xs font-black text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400/20 shrink-0" />
            <span>{profile.stars}</span>
            <span className="text-[10px] font-bold text-slate-400">{t(lang, 'stars')}</span>
          </div>
          {profile.streak > 0 && (
            <div className="flex items-center justify-center gap-1.5 bg-black/50 px-3 py-2 rounded-xl border border-white/10 text-xs font-black text-orange-400">
              <span>🔥</span>
              <span>{profile.streak}d</span>
            </div>
          )}
        </div>

        {/* Desktop Top-Right Controls */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => launchPage('settings')}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 transition cursor-pointer"
            title="Settings"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          {onLogout && (
            <button
              type="button"
              onClick={() => {
                soundFx.playClick(500);
                onLogout();
              }}
              className="p-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 transition cursor-pointer"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.header>

      {/* Main Center Stage */}
      <div className="flex-1 flex flex-col justify-center gap-5 sm:gap-6">
        {/* Compact Brand Title */}
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-3xl sm:text-5xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 select-none"
          >
            🧠 KK MINDFORGE
          </motion.h1>
          <p className="text-slate-400 text-[11px] sm:text-xs font-bold uppercase tracking-[0.25em] mt-1.5">
            {t(lang, 'tagline')}
          </p>
        </div>

        {/* Featured Play Card: Number Guess Arena */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.008, y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => launchPage('number-guess')}
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-blue-600/30 via-indigo-900/60 to-slate-950 border border-cyan-400/40 shadow-2xl shadow-cyan-500/15 cursor-pointer group"
        >
          <div className="absolute -top-20 -right-20 w-56 h-56 bg-cyan-400/15 rounded-full blur-3xl group-hover:bg-cyan-400/25 transition pointer-events-none" />
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-5">
              <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/20 border border-cyan-300/30 shadow-inner group-hover:scale-105 transition-transform shrink-0">
                <Target className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-300" />
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-[10px] sm:text-xs font-black uppercase tracking-widest text-cyan-200">
                    <Sparkles className="w-3.5 h-3.5" /> {t(lang, 'level')}{' '}
                    {(catProg.easy ?? 0) + (catProg.medium ?? 0) + (catProg.hard ?? 0) + (catProg.extreme ?? 0)} / 6,300
                  </div>
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] sm:text-xs font-black text-slate-200">
                    {t(lang, 'levelsSummary')}
                  </div>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {t(lang, 'numberGuessArena')}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl">
                  {t(lang, 'numberGuessDesc')}
                </p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 mt-3">
                  {tierPreview.map((tier) => {
                    const done = completedCats.has(tier.id);
                    const unlocked = tier.unlocked;
                    return (
                      <span
                        key={tier.id}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                          done
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                            : unlocked
                            ? 'bg-white/10 border-white/20 text-white'
                            : 'bg-black/30 border-white/10 text-slate-500'
                        }`}
                      >
                        {t(lang, tier.labelKey)} {tier.doneCount}/{tier.totalCount} {done ? '✓' : unlocked ? '' : '🔒'}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="w-full md:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 text-slate-950 font-black text-sm sm:text-base uppercase tracking-widest shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 shrink-0 group-hover:brightness-110 transition">
              <Play className="w-4 h-4 fill-slate-950" /> {t(lang, 'playNow')}
            </div>
          </div>
        </motion.div>

        {/* Core Game Modes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5">
          {CORE_MODES.map((mode, idx) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * (idx + 1) }}
              whileHover={{ scale: 1.02, y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => launchPage(mode.id)}
              className={`h-full p-5 sm:p-6 rounded-3xl bg-gradient-to-br border backdrop-blur-xl cursor-pointer flex flex-col justify-between gap-5 transition-all shadow-lg ${mode.style}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="p-3 rounded-2xl bg-black/30 border border-white/10 shrink-0">
                  {mode.icon}
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${mode.badgeStyle}`}
                >
                  {mode.badge}
                </span>
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">{mode.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300/90 mt-1">{mode.desc}</p>
                <div className="mt-2.5 inline-block px-2.5 py-1 rounded-lg bg-black/35 border border-white/10 text-[10px] font-bold text-slate-300">
                  {mode.levelInfo}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Full-Width Utility Dock */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {DOCK_ITEMS.map(item => (
          <motion.button
            key={item.id}
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => launchPage(item.id)}
            className={`h-full p-3.5 sm:p-4 rounded-2xl border backdrop-blur-md flex items-center gap-3 text-left transition cursor-pointer ${item.accent}`}
          >
            <div className="p-2.5 rounded-xl bg-black/35 border border-white/10 shrink-0">
              {item.icon}
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-white truncate">{item.label}</div>
              <div className="text-[10px] sm:text-xs text-slate-400 truncate">{item.sub}</div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default LobbyView;
