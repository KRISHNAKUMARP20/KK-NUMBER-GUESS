import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, BookOpen, ShieldCheck, Gamepad2, Lightbulb, Lock, Trash2 } from 'lucide-react';
import { soundFx } from '../utils/audio';
import { AppLanguage, t } from '../utils/i18n';

interface InfoGuideViewProps {
  onBack: () => void;
  initialTab?: 'howto' | 'privacy';
  language?: AppLanguage;
}

export const InfoGuideView: React.FC<InfoGuideViewProps> = ({
  onBack,
  initialTab = 'howto',
  language = 'en',
}) => {
  const [tab, setTab] = useState<'howto' | 'privacy'>(initialTab);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            soundFx.playClick(500);
            onBack();
          }}
          className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> {t(language, 'back')}
        </button>

        <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-2xl border border-white/10">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick(600);
              setTab('howto');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer ${
              tab === 'howto'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> {t(language, 'howToPlay')}
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick(600);
              setTab('privacy');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer ${
              tab === 'privacy'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> {t(language, 'privacyPolicy')}
          </button>
        </div>
      </div>

      {tab === 'howto' ? (
        <motion.div
          key="howto"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-3xl bg-[#0B0E14]/95 border border-white/10 shadow-2xl flex flex-col gap-5"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-300">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">How to Play KK MindForge</h2>
              <p className="text-xs text-slate-400">Everything you need to climb 10,000 math and logic levels.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <h3 className="text-sm font-black text-blue-300 mb-1">1. Number Guess (10,000 Levels)</h3>
              <p className="text-slate-300">
                Read the secret clue at the top, type a number inside the allowed range, and watch heat hints
                (Burning, Hot, Warm, Cool, Cold) plus High/Low arrows to zero in before hearts run out.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <h3 className="text-sm font-black text-amber-300 mb-1 flex items-center gap-1">
                <Lightbulb className="w-4 h-4" /> 2. Hint Tokens & Rewards Shop
              </h3>
              <p className="text-slate-300">
                Every win grants Coins, Stars, and XP. Spend your Coins in the Rewards Shop on Bonus Hero Mascots
                or Hint Tokens to narrow down tough secret numbers during gameplay.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <h3 className="text-sm font-black text-purple-300 mb-1">3. Maths Academy & Brain Games</h3>
              <p className="text-slate-300">
                Practice Addition, Subtraction, Multiplication, Division, Fractions, Algebra, Memory Grid, and
                Logic Patterns to level up faster and unlock achievements.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <h3 className="text-sm font-black text-emerald-300 mb-1">4. Daily Streak & Parent Mode</h3>
              <p className="text-slate-300">
                Solve the Daily Challenge each day to build your streak. Parents can tap Parent Mode (default PIN:
                <span className="font-mono text-white font-bold"> 1234</span>) to set daily screen-time limits and
                customize access rules.
              </p>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="privacy"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-3xl bg-[#0B0E14]/95 border border-white/10 shadow-2xl flex flex-col gap-5 text-xs sm:text-sm leading-relaxed text-slate-300"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">Privacy Policy</h2>
              <p className="text-xs text-slate-400">KK MindForge — Educational Math & Logic App</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-2">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-400" /> Data Stored on Your Device
            </h3>
            <p className="text-xs text-slate-300">
              KK MindForge stores gameplay progress (levels unlocked, XP, coins, hint tokens, mascot selection, sound
              preferences, and parent settings) locally on your device using browser/app storage so the game works
              offline and remembers your profile.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-2">
            <h3 className="text-sm font-black text-white">Optional Google Sign-In</h3>
            <p className="text-xs text-slate-300">
              If you choose &ldquo;Continue with Google&rdquo;, authentication is handled by Google Firebase
              Authentication. KK MindForge only uses your Google display name and user ID locally to identify your
              student profile session. You can also play offline with a nickname without signing into Google.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-2">
            <h3 className="text-sm font-black text-white">No Ads or Data Selling</h3>
            <p className="text-xs text-slate-300">
              KK MindForge contains zero third-party advertising networks and does not sell, rent, or trade user data
              to marketers or data brokers.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-2">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Trash2 className="w-4 h-4 text-rose-400" /> Data Deletion & Controls
            </h3>
            <p className="text-xs text-slate-300">
              You can clear all local progress anytime inside <strong>Settings &rarr; Reset All Data</strong>, sign
              out with <strong>Logout</strong>, or uninstall the app from your device to erase stored app data.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default InfoGuideView;
