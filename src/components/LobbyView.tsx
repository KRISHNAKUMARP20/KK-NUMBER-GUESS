import React from 'react';
import { motion } from 'motion/react';
import { Download, Play } from 'lucide-react';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';

interface LobbyViewProps {
  profile: PlayerProfile;
  onPlayCurrentLevel: () => void;
  onInstall?: () => void;
}

const TITLE_LINE_1 = ['K', 'K'];
const TITLE_LINE_2 = ['G', 'U', 'E', 'S', 'S', ' ', 'N', 'U', 'M', 'B', 'E', 'R'];

const FLOAT_SYMBOLS = [
  { char: '?', x: '8%', y: '18%', size: 'text-4xl', delay: 0 },
  { char: '7', x: '88%', y: '14%', size: 'text-3xl', delay: 0.8 },
  { char: '÷', x: '12%', y: '72%', size: 'text-3xl', delay: 1.6 },
  { char: '3', x: '90%', y: '68%', size: 'text-4xl', delay: 0.4 },
  { char: '×', x: '78%', y: '38%', size: 'text-2xl', delay: 2.2 },
  { char: '5', x: '20%', y: '40%', size: 'text-2xl', delay: 1.2 },
];

export const LobbyView: React.FC<LobbyViewProps> = ({
  profile,
  onPlayCurrentLevel,
  onInstall,
}) => {
  const hasProgress = profile.highestLevelUnlocked > 1;
  let letterIndex = 0;

  const renderLetters = (letters: string[], extraClass: string) =>
    letters.map((ch, i) => {
      if (ch === ' ') return <span key={`sp-${i}`} className="inline-block w-4 sm:w-6" />;
      letterIndex += 1;
      return (
        <motion.span
          key={`${extraClass}-${i}`}
          initial={{ opacity: 0, y: 34, rotateX: -90 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 0.08 * letterIndex, type: 'spring', stiffness: 240, damping: 18 }}
          className={`inline-block ${extraClass}`}
        >
          {ch}
        </motion.span>
      );
    });

  return (
    <div className="relative w-full max-w-3xl mx-auto px-4 py-12 sm:py-20 flex flex-col items-center justify-center text-center gap-8 min-h-[75vh]">
      {/* Floating math symbols */}
      {FLOAT_SYMBOLS.map((s, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.35, 0.15, 0.35], y: [0, -18, 0], rotate: [0, 10, -8, 0] }}
          transition={{ duration: 6 + i, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
          className={`absolute ${s.size} font-black font-mono text-indigo-400/40 pointer-events-none select-none`}
          style={{ left: s.x, top: s.y }}
        >
          {s.char}
        </motion.span>
      ))}

      {/* Title */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative"
      >
        <div className="absolute -inset-6 bg-gradient-to-r from-blue-600/30 via-indigo-600/30 to-purple-600/30 blur-3xl rounded-full pointer-events-none animate-pulse" />
        <h1 className="relative text-5xl sm:text-7xl font-black tracking-tight leading-none [perspective:600px]">
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(99,102,241,0.45)]">
            {renderLetters(TITLE_LINE_1, '')}
          </span>
          <br />
          <span className="text-white">{renderLetters(TITLE_LINE_2, '')}</span>
        </h1>
      </motion.div>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        className="text-sm sm:text-lg text-slate-400 max-w-xl leading-relaxed"
      >
        A secret number hides between{' '}
        <span className="text-blue-300 font-bold font-mono">1</span> and{' '}
        <span className="text-purple-300 font-bold font-mono">1000</span>. Crack
        it with pure logic and climb through{' '}
        <span className="text-white font-bold">10,000 levels</span> of rising
        difficulty.
      </motion.p>

      {/* ENTER Button */}
      <motion.button
        id="home-enter-btn"
        initial={{ opacity: 0, y: 16 }}
        animate={{
          opacity: 1,
          y: 0,
          boxShadow: [
            '0 0 25px rgba(59,130,246,0.35)',
            '0 0 55px rgba(139,92,246,0.55)',
            '0 0 25px rgba(59,130,246,0.35)',
          ],
        }}
        transition={{
          opacity: { delay: 1.15, duration: 0.6 },
          y: { delay: 1.15, duration: 0.6 },
          boxShadow: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
        }}
        whileHover={{ scale: 1.06, rotate: -1 }}
        whileTap={{ scale: 0.94, rotate: 1 }}
        onClick={() => {
          soundFx.playClick(850);
          onPlayCurrentLevel();
        }}
        className="mt-2 px-16 py-5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 border border-white/15 text-white font-black text-xl sm:text-2xl tracking-[0.25em] uppercase flex items-center gap-3 cursor-pointer shadow-2xl hover:brightness-110"
      >
        <motion.span
          animate={{ x: [0, 4, 0] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
        >
          <Play className="w-6 h-6 fill-white" />
        </motion.span>
        {hasProgress ? `Continue • Level ${profile.highestLevelUnlocked}` : 'Enter'}
      </motion.button>

      {/* Subtle current level hint */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="text-[11px] font-mono uppercase tracking-widest text-slate-500"
      >
        {hasProgress
          ? `Resuming at Level ${profile.highestLevelUnlocked} — your progress is saved`
          : `Level ${profile.highestLevelUnlocked} / 10,000`}
      </motion.span>

        {onInstall && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.55 }}
            onClick={onInstall}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-widest text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Install KK Guess Number"
          >
            <Download className="h-4 w-4" />
            Install app
          </motion.button>
        )}
    </div>
  );
};
