import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Star, Coins, Zap, Trophy, Heart, Sparkles, Clock } from 'lucide-react';
import { generateQuestion, MathQuestion } from '../utils/mathQuestions';
import { soundFx } from '../utils/audio';

const DAILY_COOLDOWN_MS = 24 * 60 * 60 * 1000;

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map(v => String(v).padStart(2, '0')).join(':');
}

interface DailyChallengeProps {
  currentStreak: number;
  lastDailyCompletedAt?: number;
  onCompleteDaily: (streakInc: boolean) => void;
  onBack: () => void;
}

export const DailyChallenge: React.FC<DailyChallengeProps> = ({
  currentStreak,
  lastDailyCompletedAt,
  onCompleteDaily,
  onBack,
}) => {
  const [gameState, setGameState] = useState<'intro' | 'play' | 'feedback' | 'completed'>('intro');
  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | number | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean>(false);
  const [hearts, setHearts] = useState<number>(3);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainingMs = lastDailyCompletedAt
    ? Math.max(0, lastDailyCompletedAt + DAILY_COOLDOWN_MS - now)
    : 0;
  const isLocked = remainingMs > 0;

  // Generate 3 random questions from different topics
  const startChallenge = () => {
    soundFx.playClick(750);
    const topics: ('addition' | 'subtraction' | 'multiplication' | 'division' | 'shapes' | 'time' | 'money')[] = [
      'addition', 'subtraction', 'multiplication', 'shapes', 'time', 'money'
    ];
    
    // Choose 3 unique topics
    const chosenTopics = topics.sort(() => Math.random() - 0.5).slice(0, 3);
    const generated = chosenTopics.map(t => generateQuestion(t, 'medium'));
    
    setQuestions(generated);
    setCurrentIdx(0);
    setHearts(3);
    setSelectedAnswer(null);
    setGameState('play');
  };

  const handleSelect = (ans: string | number) => {
    if (gameState !== 'play') return;
    setSelectedAnswer(ans);
    const correct = ans === questions[currentIdx].answer;
    setIsAnswerCorrect(correct);

    if (correct) {
      soundFx.playCorrect();
    } else {
      soundFx.playHeartLoss();
      setHearts(prev => prev - 1);
    }
    setGameState('feedback');
  };

  const handleNext = () => {
    soundFx.playClick(500);
    
    if (hearts <= 0) {
      // Failed challenge
      soundFx.playGameOver();
      setGameState('intro');
      return;
    }

    if (currentIdx + 1 >= 3) {
      // Completed!
      soundFx.playVictoryFanfare();
      onCompleteDaily(true);
      setGameState('completed');
    } else {
      setCurrentIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setGameState('play');
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            soundFx.playClick(500);
            onBack();
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm cursor-pointer"
        >
          ← Main Menu
        </button>
        <span className="text-sm font-black text-amber-400 flex items-center gap-1">
          <Flame className="w-4 h-4 fill-amber-500/20" /> Streak: {currentStreak} days
        </span>
      </div>

      {/* Intro state */}
      {gameState === 'intro' && (
        <div className="p-8 rounded-3xl bg-slate-900 border border-amber-500/30 text-center flex flex-col gap-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-[-10%] right-[-10%] w-36 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <Calendar className="w-16 h-16 mx-auto text-amber-400 animate-pulse" />
          <h2 className="text-2xl font-black text-white">Daily Mixed Quest</h2>
          <p className="text-sm text-slate-400 leading-relaxed max-w-xs mx-auto">
            Solve 3 random math & logic challenges with 3 hearts. Succeed to extend your daily streak and earn bonuses!
          </p>

          <div className="flex justify-center gap-6 bg-slate-950 p-4 rounded-2xl border border-white/5">
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Coins</span>
              <span className="text-sm font-black text-yellow-400 flex items-center gap-0.5"><Coins className="w-3.5 h-3.5" /> +50</span>
            </div>
            <div className="flex flex-col items-center border-l border-white/10 pl-5">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Stars</span>
              <span className="text-sm font-black text-amber-400 flex items-center gap-0.5"><Star className="w-3.5 h-3.5" /> +5</span>
            </div>
            <div className="flex flex-col items-center border-l border-white/10 pl-5">
              <span className="text-[10px] text-slate-500 font-bold uppercase">XP</span>
              <span className="text-sm font-black text-purple-400 flex items-center gap-0.5"><Zap className="w-3.5 h-3.5" /> +100</span>
            </div>
          </div>

          {isLocked ? (
            <div className="w-full py-4 px-5 rounded-2xl bg-slate-950 border border-amber-400/30 flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-300">
                <Clock className="w-4 h-4" /> Today&apos;s Challenge Completed
              </div>
              <div className="text-2xl font-black font-mono text-white tracking-wider">
                {formatCountdown(remainingMs)}
              </div>
              <p className="text-[11px] text-slate-400">
                Next Daily Challenge unlocks automatically after 24 hours.
              </p>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={startChallenge}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-orange-950/40 hover:brightness-105 cursor-pointer"
            >
              Start Daily Quest
            </motion.button>
          )}
        </div>
      )}

      {/* Play state */}
      {gameState === 'play' && questions[currentIdx] && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">Quest {currentIdx + 1} of 3</span>
            <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-lg border border-white/5 text-rose-500">
              {Array.from({ length: 3 }).map((_, i) => (
                <Heart key={i} className={`w-3.5 h-3.5 ${i < hearts ? 'fill-rose-500' : 'text-slate-800'}`} />
              ))}
            </div>
          </div>

          <div className="text-center py-4">
            <h3 className="text-lg font-black text-white leading-relaxed">
              {questions[currentIdx].questionText}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {questions[currentIdx].options.map((opt, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelect(opt)}
                className="py-4 px-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-sm cursor-pointer"
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Answer feedback state */}
      {gameState === 'feedback' && questions[currentIdx] && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-5 shadow-2xl">
          <div className="text-center">
            <span className="text-5xl block mb-2">{isAnswerCorrect ? '🎉' : '💥'}</span>
            <h3 className={`text-xl font-extrabold ${isAnswerCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isAnswerCorrect ? 'Correct Answer!' : 'Oh no, wrong Answer!'}
            </h3>
            {hearts <= 0 && <p className="text-xs text-rose-400 mt-2 font-bold uppercase tracking-widest">You lost all hearts!</p>}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleNext}
            className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest cursor-pointer shadow-lg"
          >
            {hearts <= 0 ? 'Retry Challenge' : currentIdx + 1 >= 3 ? 'Claim Victory' : 'Next Quest'}
          </motion.button>
        </div>
      )}

      {/* Challenge Completed screen */}
      {gameState === 'completed' && (
        <div className="p-8 rounded-3xl bg-slate-900 border border-amber-500/40 text-center flex flex-col gap-6 shadow-2xl relative">
          <Trophy className="w-16 h-16 mx-auto text-yellow-400 animate-bounce" />
          <h2 className="text-2xl font-black text-white">Daily Quest Cleared!</h2>
          <p className="text-sm text-slate-300">
            You solved all daily challenges with flying colors!
          </p>

          <div className="flex flex-wrap justify-center gap-6 bg-slate-950 p-4 rounded-2xl border border-white/5">
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-400">Streak Extended</span>
              <span className="text-base font-black text-amber-400 flex items-center gap-1">
                <Flame className="w-4 h-4 fill-amber-500/25" /> {currentStreak + 1} Days
              </span>
            </div>
            <div className="flex flex-col items-center border-l border-white/10 pl-5">
              <span className="text-xs text-slate-400">Next Challenge In</span>
              <span className="text-base font-black font-mono text-cyan-300 flex items-center gap-1">
                <Clock className="w-4 h-4" /> {formatCountdown(remainingMs || DAILY_COOLDOWN_MS)}
              </span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              soundFx.playClick(500);
              onBack();
            }}
            className="w-full py-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm uppercase tracking-widest cursor-pointer"
          >
            Return to Dashboard
          </motion.button>
        </div>
      )}
    </div>
  );
};

// Helper flame definition (missing from imports in code)
const Flame = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);
export default DailyChallenge;
