import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Star, Coins, Zap, Trophy, Timer, Eye } from 'lucide-react';
import { BRAIN_GAMES_LIST, generateBrainQuestion, BrainGameQuestion, BrainGameType } from '../utils/brainGameEngine';
import { soundFx } from '../utils/audio';

interface BrainGamesProps {
  onAddRewards: (coins: number, stars: number, xp: number, gameId: string, correct: boolean) => void;
  onBack: () => void;
}

export const BrainGames: React.FC<BrainGamesProps> = ({
  onAddRewards,
  onBack,
}) => {
  const [selectedGame, setSelectedGame] = useState<BrainGameType | null>(null);
  const [gameState, setGameState] = useState<'select' | 'flash' | 'play' | 'feedback' | 'finished'>('select');
  
  const [currentQuestion, setCurrentQuestion] = useState<BrainGameQuestion | null>(null);
  const [questionCount, setQuestionCount] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);

  // Quick Math / Brain timer limits
  const [quickTimer, setQuickTimer] = useState<number>(5);
  const [isFlashed, setIsFlashed] = useState<boolean>(false);
  const [typedMemoryGuess, setTypedMemoryGuess] = useState<string>('');

  const startGame = (type: BrainGameType) => {
    soundFx.playClick(600);
    setSelectedGame(type);
    setQuestionCount(0);
    setCorrectCount(0);
    loadNextQuestion(type, 0);
  };

  const loadNextQuestion = (type: BrainGameType, count: number) => {
    const question = generateBrainQuestion(type, count + 1);
    setCurrentQuestion(question);
    setSelectedAnswer(null);
    setTypedMemoryGuess('');
    
    if (type === 'memory') {
      setGameState('flash');
      setIsFlashed(false);
      soundFx.playPowerup();
      
      // Flash the digits for 1.5 seconds
      setTimeout(() => {
        setIsFlashed(true);
        setGameState('play');
      }, 1800);
    } else if (type === 'quick') {
      setGameState('play');
      setQuickTimer(5);
    } else {
      setGameState('play');
    }
  };

  // Timer for Quick Math
  useEffect(() => {
    if (selectedGame !== 'quick' || gameState !== 'play') return;
    const interval = setInterval(() => {
      setQuickTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAnswer(999999); // trigger wrong answer/timeout
          return 0;
        }
        soundFx.playTimerTick(prev <= 2);
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [selectedGame, gameState, currentQuestion]);

  const handleAnswer = (ans: string | number) => {
    if (gameState !== 'play' || !currentQuestion) return;
    setSelectedAnswer(ans);

    const isAnsCorrect = String(ans).toLowerCase().trim() === String(currentQuestion.answer).toLowerCase().trim();
    setIsCorrect(isAnsCorrect);

    if (isAnsCorrect) {
      soundFx.playCorrect();
      setCorrectCount(prev => prev + 1);
    } else {
      soundFx.playHeartLoss();
    }

    setGameState('feedback');
  };

  const handleNext = () => {
    soundFx.playClick(500);
    
    // Add rewards
    if (isCorrect) {
      onAddRewards(10, 1, 20, selectedGame || 'quick', true);
    } else {
      onAddRewards(0, 0, 4, selectedGame || 'quick', false);
    }

    if (questionCount + 1 >= 5) {
      soundFx.playVictoryFanfare();
      setGameState('finished');
    } else {
      const nextCount = questionCount + 1;
      setQuestionCount(nextCount);
      loadNextQuestion(selectedGame!, nextCount);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Header bar */}
      {gameState === 'select' ? (
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundFx.playClick(500);
              onBack();
            }}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm cursor-pointer"
          >
            ← Main Menu
          </button>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-400" /> Brain Games
          </h2>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-purple-400 uppercase tracking-widest">
            Game: {BRAIN_GAMES_LIST.find(g => g.id === selectedGame)?.name}
          </span>
          {gameState !== 'finished' && (
            <div className="px-3.5 py-1.5 rounded-full bg-slate-950 border border-white/10 text-xs font-bold text-slate-300">
              Quest: {questionCount + 1} / 5
            </div>
          )}
        </div>
      )}

      {/* Select game grid */}
      {gameState === 'select' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {BRAIN_GAMES_LIST.map(game => (
            <motion.div
              key={game.id}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startGame(game.id as BrainGameType)}
              className="p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-white/5 hover:border-purple-500/40 transition cursor-pointer flex flex-col gap-2 group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />
              <h3 className="text-base font-black text-white">{game.name}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{game.desc}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Flashing state (for Memory Games) */}
      {gameState === 'flash' && currentQuestion && (
        <div className="w-full max-w-md mx-auto p-12 rounded-3xl bg-slate-900 border border-purple-500/30 flex flex-col items-center gap-6 shadow-2xl">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-[0.25em] flex items-center gap-1">
            <Eye className="w-4 h-4 animate-pulse" /> Memorize Now!
          </span>
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5 }}
            className="text-5xl font-black font-mono tracking-widest text-white drop-shadow-[0_0_20px_rgba(167,139,250,0.5)]"
          >
            {currentQuestion.questionText}
          </motion.div>
        </div>
      )}

      {/* Active Question view */}
      {gameState === 'play' && currentQuestion && (
        <div className="w-full max-w-md mx-auto p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-6 shadow-2xl relative">
          
          {/* Quick math timer progress */}
          {selectedGame === 'quick' && (
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-950 rounded-t-3xl overflow-hidden">
              <div
                style={{ width: `${(quickTimer / 5) * 100}%` }}
                className={`h-full transition-all duration-1000 ${quickTimer <= 2 ? 'bg-rose-500' : 'bg-purple-500'}`}
              />
            </div>
          )}

          {/* Instructions */}
          {currentQuestion.instructions && (
            <span className="text-[10px] font-mono font-bold text-center text-slate-400 uppercase tracking-widest">
              {currentQuestion.instructions}
            </span>
          )}

          {/* Main prompt */}
          <div className="text-center py-2">
            {selectedGame === 'memory' ? (
              <h3 className="text-lg font-bold text-slate-300">
                What were the flashed numbers?
              </h3>
            ) : (
              <h3 className="text-xl font-extrabold text-white leading-relaxed">
                {currentQuestion.questionText}
              </h3>
            )}
          </div>

          {/* Input for memory game */}
          {selectedGame === 'memory' ? (
            <div className="flex flex-col gap-4">
              <input
                type="text"
                value={typedMemoryGuess}
                onChange={e => setTypedMemoryGuess(e.target.value.replace(/\D/g, ''))}
                placeholder="Type the digits..."
                maxLength={10}
                className="w-full px-4 py-3.5 rounded-2xl bg-black border border-white/10 text-white font-mono font-bold text-center text-2xl focus:outline-none focus:border-purple-500"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnswer(typedMemoryGuess)}
                className="w-full py-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-sm uppercase tracking-widest cursor-pointer shadow-lg"
              >
                Submit Answer
              </motion.button>
            </div>
          ) : (
            /* Multi options for other games */
            <div className="grid grid-cols-2 gap-3">
              {currentQuestion.options.map((opt, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleAnswer(opt)}
                  className="py-4 px-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-sm cursor-pointer"
                >
                  {opt}
                </motion.button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Answer feedback view */}
      {gameState === 'feedback' && currentQuestion && (
        <div className="w-full max-w-md mx-auto p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-5 shadow-2xl">
          <div className="text-center">
            <span className="text-5xl block mb-2">{isCorrect ? '🤩' : '🥺'}</span>
            <h3 className={`text-xl font-extrabold ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isCorrect ? 'Correct! Awesome!' : 'Incorrect! Try harder!'}
            </h3>
            <p className="text-xs text-slate-400 mt-2">
              The correct answer was: <strong className="text-white font-mono">{currentQuestion.answer}</strong>
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleNext}
            className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest shadow-lg cursor-pointer"
          >
            {questionCount === 4 ? 'Finish Game' : 'Next Level →'}
          </motion.button>
        </div>
      )}

      {/* Finished Summary screen */}
      {gameState === 'finished' && (
        <div className="w-full max-w-md mx-auto p-8 rounded-3xl bg-slate-900 border border-purple-500/40 text-center flex flex-col gap-5 shadow-2xl">
          <Trophy className="w-14 h-14 mx-auto text-yellow-400 animate-bounce" />
          <h2 className="text-2xl font-black text-white">Brain training Done!</h2>
          <p className="text-sm text-slate-300">
            You got <b className="text-indigo-400 font-bold">{correctCount} out of 5</b> answers correct!
          </p>
          
          <div className="flex justify-center gap-4 bg-slate-950 p-4 rounded-2xl border border-white/5">
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-400">Coins</span>
              <span className="text-base font-black text-yellow-400 flex items-center gap-1">
                <Coins className="w-4 h-4" /> +{correctCount * 6}
              </span>
            </div>
            <div className="flex flex-col items-center border-l border-white/10 pl-4">
              <span className="text-xs text-slate-400">Stars</span>
              <span className="text-base font-black text-amber-400 flex items-center gap-1">
                <Star className="w-4 h-4" /> +{correctCount}
              </span>
            </div>
            <div className="flex flex-col items-center border-l border-white/10 pl-4">
              <span className="text-xs text-slate-400">XP</span>
              <span className="text-base font-black text-purple-400 flex items-center gap-1">
                <Zap className="w-4 h-4" /> +{correctCount * 20}
              </span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              soundFx.playClick(500);
              setGameState('select');
              setSelectedGame(null);
            }}
            className="w-full py-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs uppercase tracking-widest cursor-pointer shadow-lg"
          >
            Play Another Game
          </motion.button>
        </div>
      )}
    </div>
  );
};
