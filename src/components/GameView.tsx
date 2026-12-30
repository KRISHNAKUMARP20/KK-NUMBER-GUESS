import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useAnimationControls } from 'motion/react';
import confetti from 'canvas-confetti';
import { Heart, ArrowUp, ArrowDown, Home, Crown, Trophy, Lightbulb, Clock } from 'lucide-react';
import { LevelConfig, GuessRecord } from '../types';
import { soundFx } from '../utils/audio';
import { getProximity, getLevelClue, TOTAL_LEVELS, CATEGORY_CONFIG } from '../utils/levelEngine';
import { AppLanguage, t } from '../utils/i18n';

interface GameViewProps {
  levelConfig: LevelConfig;
  hintTokens?: number;
  language?: AppLanguage;
  onUseHint?: () => void;
  onResult: (won: boolean) => void;
  onNextLevel: () => void;
  onRetry: () => void;
  onHome: () => void;
}

export const GameView: React.FC<GameViewProps> = ({
  levelConfig,
  hintTokens = 0,
  language = 'en',
  onUseHint,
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
  const [timeLeft, setTimeLeft] = useState<number | undefined>(levelConfig.timerSeconds);
  const [rangeHint, setRangeHint] = useState<string | null>(null);

  const handleUseHintToken = () => {
    if (status !== 'playing' || rangeHint || hintTokens <= 0 || !onUseHint) return;
    soundFx.playCorrect();
    const target = levelConfig.targetNumber;
    const totalSpan = Math.max(1, levelConfig.maxRange - levelConfig.minRange);
    const bandRadius = Math.max(2, Math.floor(totalSpan * 0.15));
    const offset = Math.floor((target * 7) % (bandRadius + 1));
    const lowBound = Math.max(levelConfig.minRange, target - offset);
    const highBound = Math.min(levelConfig.maxRange, Math.max(target, lowBound + bandRadius));
    const parity = target % 2 === 0 ? 'Even' : 'Odd';
    setRangeHint(`Target is ${parity} and between ${lowBound} and ${highBound}.`);
    onUseHint();
  };

  // Clue for this level's target number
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
    }, 12);
    return () => clearInterval(t);
  }, [clue]);

  // Game countdown timer logic
  useEffect(() => {
    if (timeLeft === undefined || status !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === undefined) return undefined;
        if (prev <= 1) {
          clearInterval(timer);
          setStatus('lost');
          setFeedback(`💀 Time's up! The number was ${levelConfig.targetNumber}`);
          soundFx.playGameOver();
          onResult(false);
          return 0;
        }
        soundFx.playTimerTick(prev <= 6);
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, status, levelConfig]);

  // Shake controller for wrong guesses
  const shakeControls = useAnimationControls();
  const triggerShake = () => {
    shakeControls.start({
      x: [0, -12, 12, -8, 8, -4, 4, 0],
      transition: { duration: 0.45, ease: 'easeInOut' },
    });
  };

  // Keyboard input listeners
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
      const maxDigits = levelConfig.maxRange.toString().length;
      if (currentGuess.length >= maxDigits) return;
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

  // Show result overlay shortly after game ends
  useEffect(() => {
    if (status === 'playing' || resultShown) return;
    const t = setTimeout(() => setResultShown(true), status === 'won' ? 1100 : 900);
    return () => clearTimeout(t);
  }, [status, resultShown]);

  const totalForMode = levelConfig.category
    ? CATEGORY_CONFIG[levelConfig.category].totalLevels
    : TOTAL_LEVELS;
  const isFinalLevel = levelConfig.levelNumber >= totalForMode;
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
      {/* Top status bar */}
      <motion.div
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#0B0E14]/90 border border-white/10 shadow-xl backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
          <motion.div
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-700 text-white font-black font-mono text-xs shadow-lg"
          >
            {levelConfig.levelNumber > 0
              ? levelConfig.category
                ? `LEVEL ${levelConfig.levelNumber} / ${totalForMode}`
                : `LEVEL ${levelConfig.levelNumber}`
              : 'CUSTOM'}
          </motion.div>
          {levelConfig.isBoss && (
            <span className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
              <Crown className="w-3.5 h-3.5" /> BOSS
            </span>
          )}
        </div>

        {/* Timer display */}
        {timeLeft !== undefined && (
          <div className="flex items-center gap-1 text-xs font-mono font-bold px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-amber-400">
            <Clock className="w-3.5 h-3.5" /> {timeLeft}s
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5">
            <AnimatePresence>
              {Array.from({ length: levelConfig.maxHearts }).map((_, idx) =>
                idx < heartsRemaining ? (
                  <motion.span
                    key={`filled-${idx}`}
                    exit={{ scale: 0, rotate: 30, opacity: 0 }}
                  >
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                  </motion.span>
                ) : (
                  <motion.span
                    key={`empty-${idx}`}
                    initial={{ scale: 0.6 }}
                  >
                    <Heart className="w-4 h-4 text-slate-800" />
                  </motion.span>
                )
              )}
            </AnimatePresence>
          </div>
          <button
            onClick={() => {
              soundFx.playClick(500);
              onHome();
            }}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Clue card */}
      <motion.div
        className="rounded-2xl p-[1px] bg-gradient-to-r from-blue-500/70 via-purple-500/70 to-cyan-400/70 shadow-lg"
      >
        <div className="rounded-2xl bg-[#0B0E14]/95 px-4 py-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-[0.25em] text-amber-300 font-mono">
                {t(language, 'clue')}
              </span>
            </div>
            {onUseHint && status === 'playing' && !rangeHint && (
              <button
                type="button"
                disabled={hintTokens <= 0}
                onClick={handleUseHintToken}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
                  hintTokens > 0
                    ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-400/40'
                    : 'bg-white/5 text-slate-500 border-white/10 cursor-not-allowed'
                }`}
              >
                💡 {t(language, 'useHint')} ({hintTokens})
              </button>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-medium">
            {typedClue}
          </p>
          {rangeHint && (
            <p className="mt-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs font-bold text-amber-200">
              💡 Bonus Hint: {rangeHint}
            </p>
          )}
        </div>
      </motion.div>

      {/* Feedback banner */}
      <div className={`p-3 rounded-2xl bg-[#0B0E14]/90 border text-center text-sm font-semibold backdrop-blur-md ${feedbackStyles}`}>
        {feedback}
      </div>

      {/* Number Display */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur opacity-30" />
        <div className="relative h-24 bg-[#0F131A] rounded-3xl border border-white/10 flex items-center justify-center overflow-hidden">
          <span className="text-5xl font-black font-mono tracking-widest text-white">
            {currentGuess || '—'}
          </span>
        </div>
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'BACK'].map((btn) => {
          const isClear = btn === 'CLEAR';
          const isBack = btn === 'BACK';
          return (
            <motion.button
              key={btn}
              whileTap={{ scale: 0.94 }}
              onClick={() => pressKey(btn)}
              className={`h-12 rounded-xl font-bold font-mono text-lg flex items-center justify-center cursor-pointer ${
                isClear
                  ? 'bg-rose-950/30 text-rose-400 border border-rose-500/20 text-xs'
                  : isBack
                  ? 'bg-amber-950/30 text-amber-300 border border-amber-500/20 text-xs'
                  : 'bg-white/5 text-white border border-white/10'
              }`}
            >
              {isClear ? 'CLR' : isBack ? '⌫' : btn}
            </motion.button>
          );
        })}
      </div>

      {/* Submit button */}
      <motion.button
        onClick={submitGuess}
        disabled={status !== 'playing' || !currentGuess}
        className={`py-3.5 rounded-2xl font-black text-sm tracking-[0.2em] uppercase flex items-center justify-center cursor-pointer border ${
          status !== 'playing' || !currentGuess
            ? 'bg-white/5 text-slate-600 border-white/5 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white'
        }`}
      >
        {t(language, 'guessBtn')}
      </motion.button>

      {/* Guess history chips */}
      {guessHistory.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 max-h-24 overflow-y-auto">
          {guessHistory.map((item, idx) => (
            <span
              key={idx}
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
            </span>
          ))}
        </div>
      )}

      {/* Result dialog */}
      <AnimatePresence>
        {resultShown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className={`w-full max-w-xs rounded-3xl border p-6 text-center shadow-2xl ${
                status === 'won'
                  ? 'bg-[#0B0E14] border-emerald-500/40'
                  : 'bg-[#0B0E14] border-rose-500/40'
              }`}
            >
              {status === 'won' ? (
                <>
                  <Trophy className="w-12 h-12 mx-auto text-emerald-400 mb-2" />
                  <h2 className="text-xl font-black text-white">CORRECT!</h2>
                  <p className="mt-1 text-sm text-slate-300 font-mono">
                    The number was <b className="text-emerald-300">{levelConfig.targetNumber}</b>
                  </p>
                  {isFinalLevel ? (
                    <>
                      <p className="mt-3 text-xs font-bold text-amber-300">
                        {levelConfig.category
                          ? `Category Completed! +5 Free 💡 Bonus!`
                          : 'You beat all levels!'}
                      </p>
                      <button
                        onClick={() => {
                          soundFx.playClick(600);
                          onNextLevel();
                        }}
                        className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black uppercase text-xs cursor-pointer"
                      >
                        Continue →
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        soundFx.playClick(850);
                        onNextLevel();
                      }}
                      className="mt-5 w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black uppercase text-xs cursor-pointer"
                    >
                      Next Level →
                    </button>
                  )}
                </>
              ) : (
                <>
                  <span className="text-5xl block mb-2">💔</span>
                  <h2 className="text-xl font-black text-white">GAME OVER</h2>
                  <p className="mt-1 text-sm text-slate-300 font-mono">
                    The number was <b className="text-rose-300">{levelConfig.targetNumber}</b>
                  </p>
                </>
              )}

              {!(status === 'won' && isFinalLevel) && (
                <button
                  onClick={() => {
                    soundFx.playClick(650);
                    onRetry();
                  }}
                  className="mt-2 w-full py-3 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-bold uppercase text-xs cursor-pointer"
                >
                  {status === 'won' ? 'Replay Level' : 'Try Again'}
                </button>
              )}

              <button
                onClick={() => {
                  soundFx.playClick(500);
                  onHome();
                }}
                className="mt-2 w-full py-2.5 bg-transparent text-slate-500 hover:text-slate-300 font-bold uppercase text-xs cursor-pointer"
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
