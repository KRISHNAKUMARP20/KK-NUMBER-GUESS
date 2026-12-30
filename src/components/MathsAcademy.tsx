import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Coins, Flame, Award, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';
import { generateQuestion, MathQuestion, MathTopic } from '../utils/mathQuestions';
import { MATHS_ACADEMY_CATEGORIES } from '../utils/brainGameEngine';
import { soundFx } from '../utils/audio';

interface MathsAcademyProps {
  onAddRewards: (coins: number, stars: number, xp: number, topic: string, correct: boolean) => void;
  onBack: () => void;
}

export const MathsAcademy: React.FC<MathsAcademyProps> = ({
  onAddRewards,
  onBack,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<MathTopic | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [gameState, setGameState] = useState<'topic-select' | 'playing' | 'feedback'>('topic-select');
  
  const [currentQuestion, setCurrentQuestion] = useState<MathQuestion | null>(null);
  const [questionCount, setQuestionCount] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | number | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean>(false);
  const [totalTime, setTotalTime] = useState<number>(0);
  const [questionStartTime, setQuestionStartTime] = useState<number>(0);

  const startTopic = (topic: MathTopic) => {
    soundFx.playClick(600);
    setSelectedTopic(topic);
    setQuestionCount(0);
    setCorrectCount(0);
    setTotalTime(0);
    const quest = generateQuestion(topic, difficulty);
    setCurrentQuestion(quest);
    setQuestionStartTime(Date.now());
    setGameState('playing');
  };

  const selectAnswer = (ans: string | number) => {
    if (gameState !== 'playing' || !currentQuestion) return;
    const timeSpent = (Date.now() - questionStartTime) / 1000;
    setTotalTime(prev => prev + timeSpent);
    
    setSelectedAnswer(ans);
    const correct = ans === currentQuestion.answer;
    setIsAnswerCorrect(correct);
    
    if (correct) {
      soundFx.playCorrect();
      setCorrectCount(prev => prev + 1);
    } else {
      soundFx.playHeartLoss();
    }
    
    setGameState('feedback');
  };

  const handleNext = () => {
    soundFx.playClick(500);
    const correct = isAnswerCorrect;
    
    // Add reward for each question
    if (correct) {
      onAddRewards(10, 1, 15, selectedTopic || 'addition', true);
    } else {
      onAddRewards(0, 0, 3, selectedTopic || 'addition', false);
    }

    setQuestionCount(prev => prev + 1);
    setSelectedAnswer(null);
    const quest = generateQuestion(selectedTopic!, difficulty);
    setCurrentQuestion(quest);
    setQuestionStartTime(Date.now());
    setGameState('playing');
  };

  const renderVisual = (question: MathQuestion) => {
    if (!question.visualData) return null;
    const { type, value } = question.visualData;

    if (type === 'fraction') {
      const { numerator, denominator } = value;
      return (
        <div className="flex justify-center my-4">
          <svg width="120" height="120" viewBox="0 0 100 100" className="drop-shadow-[0_0_12px_rgba(99,102,241,0.4)]">
            <circle cx="50" cy="50" r="45" fill="#1E293B" stroke="#475569" strokeWidth="2" />
            {Array.from({ length: denominator }).map((_, idx) => {
              const angle = (360 / denominator) * idx;
              const nextAngle = (360 / denominator) * (idx + 1);
              const x1 = 50 + 45 * Math.cos((Math.PI * angle) / 180);
              const y1 = 50 + 45 * Math.sin((Math.PI * angle) / 180);
              const x2 = 50 + 45 * Math.cos((Math.PI * nextAngle) / 180);
              const y2 = 50 + 45 * Math.sin((Math.PI * nextAngle) / 180);
              const largeArcFlag = 360 / denominator > 180 ? 1 : 0;
              const isColored = idx < numerator;
              
              return (
                <g key={idx}>
                  <path
                    d={`M 50 50 L ${x1} ${y1} A 45 45 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                    fill={isColored ? '#4F46E5' : 'transparent'}
                    stroke="#475569"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      );
    }
    return null;
  };

  const categories = ['Arithmetic', 'Number Theory', 'Visual & Advanced', 'Practical Math'];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Top Header */}
      {gameState === 'topic-select' ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
            <h2 className="text-2xl font-black text-white">🧮 Maths Academy</h2>
          </div>
          {/* Difficulty selector */}
          <div className="flex gap-1.5 p-1 rounded-xl bg-slate-950 border border-white/5 max-w-fit">
            {(['easy', 'medium', 'hard'] as const).map(d => (
              <button
                key={d}
                onClick={() => {
                  soundFx.playClick(500);
                  setDifficulty(d);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition cursor-pointer ${
                  difficulty === d ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest">
            Topic: {selectedTopic} ({difficulty})
          </span>
          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-full bg-slate-950 border border-white/10 text-xs font-bold text-slate-300">
              Questions: {questionCount} | Score: {correctCount}
            </div>
            <button
              onClick={() => {
                soundFx.playVictoryFanfare();
                setGameState('topic-select');
                setSelectedTopic(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs uppercase tracking-widest cursor-pointer transition shadow-md"
            >
              Finish
            </button>
          </div>
        </div>
      )}

      {/* Selector view */}
      {gameState === 'topic-select' && (
        <div className="flex flex-col gap-8">
          {categories.map(cat => {
            const list = MATHS_ACADEMY_CATEGORIES.filter(c => c.cat === cat);
            return (
              <div key={cat} className="flex flex-col gap-3">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-l-3 border-indigo-500 pl-3">
                  {cat}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {list.map(t => (
                    <motion.div
                      key={t.id}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => startTopic(t.id as MathTopic)}
                      className="p-4 rounded-xl bg-slate-900/60 border border-white/5 hover:border-indigo-500/40 hover:bg-slate-900 transition text-center cursor-pointer flex flex-col items-center justify-center min-h-[90px]"
                    >
                      <span className="text-xl font-bold">{t.name}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Active gameplay */}
      {gameState !== 'topic-select' && currentQuestion && (
        <div className="w-full max-w-xl mx-auto p-6 rounded-3xl bg-slate-900 border border-white/10 shadow-2xl flex flex-col gap-6">
          {/* Question Text */}
          <div className="text-center">
            <h3 className="text-xl font-extrabold text-white leading-relaxed">
              {currentQuestion.questionText}
            </h3>
            {renderVisual(currentQuestion)}
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedAnswer === opt;
              const isCorrectOpt = opt === currentQuestion.answer;
              
              let btnClass = 'bg-white/5 border-white/10 text-white hover:bg-white/10';
              if (gameState === 'feedback') {
                if (isCorrectOpt) {
                  btnClass = 'bg-emerald-500/20 border-emerald-500 text-emerald-300';
                } else if (isSelected) {
                  btnClass = 'bg-rose-500/20 border-rose-500 text-rose-300';
                } else {
                  btnClass = 'bg-white/2 opacity-40 border-white/5 text-slate-500';
                }
              }

              return (
                <motion.button
                  key={idx}
                  disabled={gameState === 'feedback'}
                  whileHover={{ scale: gameState === 'playing' ? 1.02 : 1 }}
                  whileTap={{ scale: gameState === 'playing' ? 0.98 : 1 }}
                  onClick={() => selectAnswer(opt)}
                  className={`py-4 px-5 rounded-2xl border font-bold text-base transition-all text-center cursor-pointer ${btnClass}`}
                >
                  {opt}
                </motion.button>
              );
            })}
          </div>

          {/* Feedback banner */}
          <AnimatePresence>
            {gameState === 'feedback' && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-5 rounded-2xl border flex flex-col gap-2 ${
                  isAnswerCorrect
                    ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2 font-black text-sm uppercase tracking-wider">
                  <AlertCircle className="w-5 h-5" />
                  {isAnswerCorrect ? 'Excellent Job! (+15 XP)' : 'Oops, incorrect! (+3 XP)'}
                </div>
                {currentQuestion.explanation && (
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    💡 {currentQuestion.explanation}
                  </p>
                )}
                
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleNext}
                  className="mt-3 w-full py-3.5 rounded-xl bg-white text-slate-900 font-extrabold text-sm uppercase tracking-widest shadow-md hover:brightness-95 cursor-pointer"
                >
                  Next Question →
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
