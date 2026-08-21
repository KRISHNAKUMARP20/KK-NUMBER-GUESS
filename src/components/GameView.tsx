import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useAnimationControls } from 'motion/react';
import confetti from 'canvas-confetti';
import { Heart, ArrowUp, ArrowDown, Home, Crown, Trophy, Lightbulb } from 'lucide-react';
import { LevelConfig, GuessRecord } from '../types';
import { soundFx } from '../utils/audio';
import { getProximity, getLevelClue, TOTAL_LEVELS } from '../utils/levelEngine';

interface GameViewProps {
  levelConfig: LevelConfig;
  onResult: (won: boolean) => void;
  onNextLevel: () => void;
  onRetry: () => void;
  onHome: () => void;
}

export const GameView: React.FC<GameViewProps> = ({
  levelConfig,
  onResult,
  onNextLevel,
  onRetry,
  onHome,
}) => {
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [heartsRemaining, setHeartsRemaining] = useState<number>(levelConfig.maxHearts);
  const [guessHistory, setGuessHistory] = useState<GuessRecord[]>([]);
  const [feedback, setFeedback] = useState<string>(
    `Guess the number between ${levelConfig.minRange} and ${levelConfig.maxRange}`
  );
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [resultShown, setResultShown] = useState<boolean>(false);

  // Riddle clue for this level's secret number
  const clue = useMemo(() => getLevelClue(levelConfig.targetNumber), [levelConfig.targetNumber]);

  // Typewriter reveal of the clue
  const [typedClue, setTypedClue] = useState<string>('');
  useEffect(() => {
    setTypedClue('');
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setTypedClue(clue.slice(0, i));
      if (i >= clue.length) clearInterval(t);
    }, 16);
    return () => clearInterval(t);
  }, [clue]);

  // Shake controller for wrong guesses
  const shakeControls = useAnimationControls();
  const triggerShake = () => {
    soundFx && shakeControls.start({
      x: [0, -12, 12, -8, 8, -4, 4, 0],
      transition: { duration: 0.45, ease: 'easeInOut' },
    });
  };

  // Keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing') return;
      if (e.key >= '0' && e.key <= '9') pressKey(e.key);
      else if (e.key === 'Backspace') pressKey('BACK');
      else if (e.key === 'Enter') submitGuess();
      else if (e.key === 'Escape') pressKey('CLEAR');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const pressKey = (val: string) => {
    if (status !== 'playing') return;
    soundFx.playKeyPress(parseInt(val, 10) || 1);
    if (val === 'CLEAR') setCurrentGuess('');
    else if (val === 'BACK') setCurrentGuess(prev => prev.slice(0, -1));
    else {
      if (currentGuess.length >= 4) return;
      setCurrentGuess(prev => (prev === '0' ? val : prev + val));
    }
  };

  const submitGuess = () => {
    if (status !== 'playing') return;
    const guessNum = parseInt(currentGuess, 10);
    if (isNaN(guessNum) || guessNum < levelConfig.minRange || guessNum > levelConfig.maxRange) {
      soundFx.playGuessLow();
      setFeedback(`Enter a number between ${levelConfig.minRange} and ${levelConfig.maxRange}!`);
      triggerShake();
      return;
    }

    const target = levelConfig.targetNumber;
    let feedbackType: 'HIGH' | 'LOW' | 'CORRECT' = 'CORRECT';
    if (guessNum > target) feedbackType = 'HIGH';
    else if (guessNum < target) feedbackType = 'LOW';

    const nextHistory = [{ guess: guessNum, feedback: feedbackType }, ...guessHistory];
    setGuessHistory(nextHistory);
    setCurrentGuess('');

    if (feedbackType === 'CORRECT') {
      setStatus('won');
      setFeedback(`🎯 CORRECT! The number was ${target}`);
      soundFx.playCorrect();
      try {
        confetti({ particleCount: 140, spread: 85, origin: { y: 0.6 }, colors: ['#34D399', '#60A5FA', '#A78BFA', '#FBBF24'] });
        setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } }), 250);
        setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } }), 450);
      } catch {
        // safe fallback
      }
      onResult(true);
    } else {
      soundFx.playHeartLoss();
      if (feedbackType === 'HIGH') soundFx.playGuessHigh();
      else soundFx.playGuessLow();
      triggerShake();

      const prox = getProximity(guessNum, target);
      const proxText =
        prox === 'BURNING' ? '🔥 BURNING HOT!' :
        prox === 'HOT' ? '🌋 Hot!' :
        prox === 'WARM' ? '☀️ Warm' :
        prox === 'COOL' ? '🧊 Cool' :
        prox === 'COLD' ? '❄️ Cold' : '🥶 Freezing';

      setFeedback(
        feedbackType === 'HIGH'
          ? `Too HIGH — go lower. ${proxText}`
          : `Too LOW — go higher. ${proxText}`
      );

      const nextHearts = heartsRemaining - 1;
      setHeartsRemaining(nextHearts);
      if (nextHearts <= 0) {
        setStatus('lost');
        setFeedback(`💀 Out of hearts! The number was ${target}`);
        soundFx.playGameOver();
        onResult(false);
      }
    }
  };

  // Show result overlay shortly after the game ends
  React.useEffect(() => {
    if (status === 'playing' || resultShown) return;
    const t = setTimeout(() => setResultShown(true), status === 'won' ? 1100 : 900);
    return () => clearTimeout(t);
  }, [status, resultShown]);

  const isFinalLevel = levelConfig.levelNumber >= TOTAL_LEVELS;
  const lastFeedback = guessHistory[0]?.feedback;

  const feedbackStyles =
    lastFeedback === 'HIGH'
      ? 'border-rose-500/40 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.15)]'
      : lastFeedback === 'LOW'
      ? 'border-blue-500/40 text-blue-200 shadow-[0_0_20px_rgba(59,130,246,0.15)]'
      : lastFeedback === 'CORRECT'
      ? 'border-emerald-500/50 text-emerald-200 shadow-[0_0_25px_rgba(16,185,129,0.25)]'
      : 'border-white/10 text-slate-200';

  return (
    <motion.div
      animate={shakeControls}
      className="relative w-full max-w-md mx-auto px-4 py-6 flex flex-col gap-4"
    >
      {/* Top bar: level + hearts + home */}
      <motion.div
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#0B0E14]/90 border border-white/10 shadow-xl backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
          <motion.div
            initial={{ rotate: -8, scale: 0.8 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-700 text-white font-black font-mono text-sm shadow-lg shadow-indigo-900/40"
          >
            LEVEL {levelConfig.levelNumber}
          </motion.div>
          {levelConfig.isBoss && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ delay: 0.4, duration: 1.2, repeat: Infinity, repeatDelay: 1.4 }}
              className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40"
            >
              <Crown className="w-3 h-3" /> BOSS
            </motion.span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5">
            <AnimatePresence>
              {Array.from({ length: levelConfig.maxHearts }).map((_, idx) =>
                idx < heartsRemaining ? (
                  <motion.span
                    key={idx}
                    exit={{ scale: 0, rotate: 30, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  >
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]" />
                  </motion.span>
                ) : (
                  <motion.span
                    key={idx}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 0.85 }}
                  >
                    <Heart className="w-4 h-4 text-slate-800 fill-transparent" />
                  </motion.span>
                )
              )}
            </AnimatePresence>
          </div>
          <button
            id="game-home-btn"
            onClick={() => {
              soundFx.playClick(500);
              onHome();
            }}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white hover:rotate-12 transition-all cursor-pointer"
            title="Back to Home"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Journey progress bar */}
      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(1, (levelConfig.levelNumber / TOTAL_LEVELS) * 100)}%` }}
          transition={{ duration: 1.1, ease: 'easeOut', delay: 0.2 }}
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 shadow-[0_0_10px_rgba(99,102,241,0.7)]"
        />
      </div>

      {/* CLUE card with shimmering border + typewriter */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, type: 'spring', stiffness: 160, damping: 20 }}
        className="animate-shimmer-border rounded-2xl p-[1.5px] bg-gradient-to-r from-blue-500/70 via-purple-500/70 to-cyan-400/70 shadow-lg"
      >
        <div className="rounded-2xl bg-[#0B0E14]/95 px-4 py-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-[0.25em] text-amber-300 font-mono">
              Clue about the secret number
            </span>
          </div>
          <p
            className={`text-xs sm:text-sm text-slate-100 leading-relaxed font-medium ${
              typedClue.length < clue.length ? 'typewriter-cursor' : ''
            }`}
          >
            {typedClue}
          </p>
        </div>
      </motion.div>

      {/* Feedback banner */}
      <motion.div
        key={feedback}
        initial={{ opacity: 0, y: -8, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className={`p-3 rounded-2xl bg-[#0B0E14]/90 border text-center text-sm font-semibold backdrop-blur-md transition-colors ${feedbackStyles}`}
      >
        {feedback}
      </motion.div>

      {/* Number display with digit pop */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 170, damping: 20 }}
        className="relative group"
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur opacity-30 group-hover:opacity-50 transition duration-500" />
        <div className="relative h-28 bg-[#0F131A] rounded-3xl border border-white/10 shadow-2xl flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout">
            <motion.span
              key={currentGuess || 'empty'}
              initial={{ scale: 1.4, opacity: 0, y: -8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.75, opacity: 0, y: 8 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="text-6xl font-black font-mono tracking-widest text-white drop-shadow-[0_0_25px_rgba(99,102,241,0.55)]"
            >
              {currentGuess || '—'}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-2.5">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'BACK'].map((btn, idx) => {
          const isClear = btn === 'CLEAR';
          const isBack = btn === 'BACK';
          return (
            <motion.button
              key={btn}
              id={`keypad-${btn}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + idx * 0.03, type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={{ scale: 1.06, y: -2 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => pressKey(btn)}
              className={`h-14 rounded-2xl font-bold font-mono text-xl shadow-md flex items-center justify-center cursor-pointer ${
                isClear
                  ? 'bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 border border-rose-500/20 text-xs tracking-wider uppercase'
                  : isBack
                  ? 'bg-amber-950/30 hover:bg-amber-900/40 text-amber-300 border border-amber-500/20 text-xs tracking-wider uppercase'
                  : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
              }`}
            >
              {isClear ? 'CLR' : isBack ? '⌫' : btn}
            </motion.button>
          );
        })}
      </div>

      {/* Submit */}
      <motion.button
        id="game-submit-guess-btn"
        initial={{ opacity: 0, y: 16 }}
        animate={{
          opacity: 1,
          y: 0,
          boxShadow: [
            '0 0 18px rgba(59,130,246,0.25)',
            '0 0 32px rgba(139,92,246,0.45)',
            '0 0 18px rgba(59,130,246,0.25)',
          ],
        }}
        transition={{
          opacity: { delay: 0.45, duration: 0.4 },
          y: { delay: 0.45, duration: 0.4 },
          boxShadow: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
        }}
        whileHover={{ scale: currentGuess && status === 'playing' ? 1.03 : 1 }}
        whileTap={{ scale: currentGuess && status === 'playing' ? 0.95 : 1 }}
        onClick={submitGuess}
        disabled={status !== 'playing' || !currentGuess}
        className={`py-4 rounded-2xl font-black text-base tracking-[0.2em] uppercase flex items-center justify-center gap-2 cursor-pointer border ${
          status !== 'playing' || !currentGuess
            ? 'bg-white/5 text-slate-600 border-white/5 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white hover:brightness-110 border-white/10'
        }`}
      >
        GUESS
      </motion.button>

      {/* Guess history chips */}
      {guessHistory.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 max-h-24 overflow-y-auto">
          <AnimatePresence>
            {guessHistory.map((item, idx) => (
              <motion.span
                key={`${item.guess}-${guessHistory.length - idx}`}
                initial={{ opacity: 0, scale: 0.5, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold font-mono border ${
                  item.feedback === 'HIGH'
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    : item.feedback === 'LOW'
                    ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}
              >
                {item.guess}
                {item.feedback === 'HIGH' && <ArrowDown className="w-3 h-3" />}
                {item.feedback === 'LOW' && <ArrowUp className="w-3 h-3" />}
                {item.feedback === 'CORRECT' && '🎯'}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Result overlay */}
      <AnimatePresence>
        {resultShown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.6, y: 50, rotate: -2 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 17 }}
              className={`w-full max-w-xs rounded-3xl border p-7 text-center shadow-2xl ${
                status === 'won'
                  ? 'bg-gradient-to-b from-emerald-950/60 via-[#0B0E14] to-[#0B0E14] border-emerald-500/40 shadow-[0_0_50px_rgba(16,185,129,0.25)]'
                  : 'bg-gradient-to-b from-rose-950/60 via-[#0B0E14] to-[#0B0E14] border-rose-500/40 shadow-[0_0_50px_rgba(244,63,94,0.25)]'
              }`}
            >
              {status === 'won' ? (
                <>
                  <motion.div
                    animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.15, 1] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                  >
                    <Trophy className="w-12 h-12 mx-auto text-emerald-400 fill-emerald-400/20 mb-2" />
                  </motion.div>
                  <h2 className="text-2xl font-black text-white tracking-tight">CORRECT!</h2>
                  <p className="mt-1 text-sm text-slate-300 font-mono">
                    The number was{' '}
                    <b className="text-emerald-300">{levelConfig.targetNumber}</b>
                  </p>
                  {isFinalLevel && (
                    <motion.p
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ repeat: Infinity, duration: 1.6 }}
                      className="mt-3 text-sm font-bold text-amber-300"
                    >
                      🏆 You beat all 10,000 levels!
                    </motion.p>
                  )}
                  {!isFinalLevel && (
                    <motion.button
                      id="result-next-level-btn"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        soundFx.playClick(850);
                        onNextLevel();
                      }}
                      className="mt-5 w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-emerald-900/40 hover:brightness-110 cursor-pointer"
                    >
                      Next Level →
                    </motion.button>
                  )}
                </>
              ) : (
                <>
                  <motion.span
                    animate={{ rotate: [0, -12, 12, -12, 0] }}
                    transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
                    className="text-5xl block mb-2"
                  >
                    💔
                  </motion.span>
                  <h2 className="text-2xl font-black text-white tracking-tight">OUT OF HEARTS</h2>
                  <p className="mt-1 text-sm text-slate-300 font-mono">
                    The number was <b className="text-rose-300">{levelConfig.targetNumber}</b>
                  </p>
                </>
              )}

              {!(status === 'won' && isFinalLevel) && (
                <motion.button
                  id={status === 'won' ? 'result-replay-btn' : 'result-retry-btn'}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    soundFx.playClick(650);
                    onRetry();
                  }}
                  className="mt-2.5 w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold uppercase tracking-widest text-xs transition-colors cursor-pointer"
                >
                  {status === 'won' ? 'Replay Level' : 'Try Again'}
                </motion.button>
              )}

              <button
                id="result-home-btn"
                onClick={() => {
                  soundFx.playClick(500);
                  onHome();
                }}
                className="mt-2.5 w-full py-3 rounded-xl bg-transparent text-slate-500 hover:text-slate-300 font-bold uppercase tracking-widest text-xs transition-colors cursor-pointer"
              >
                Home
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
