import React from 'react';
import { motion } from 'motion/react';
import { Target, Timer, CheckCircle, AlertCircle, Award, BarChart } from 'lucide-react';
import { ProgressStats } from '../types';
import { soundFx } from '../utils/audio';

interface ProgressViewProps {
  stats: ProgressStats;
  onBack: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  stats,
  onBack,
}) => {
  const total = stats.totalQuestionsSolved || 0;
  const correct = stats.correctAnswers || 0;
  const wrong = stats.wrongAnswers || 0;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const avgSpeed = stats.averageSpeedSeconds ? stats.averageSpeedSeconds.toFixed(1) : '0';

  // Calculate strong/weak areas dynamically if not explicitly stored
  const calculatedStats = Object.entries(stats.subjectStats || {}).map(([name, val]) => {
    const sVal = val as { solved: number; correct: number; totalTimeSeconds: number };
    const acc = sVal.solved > 0 ? Math.round((sVal.correct / sVal.solved) * 100) : 0;
    return { name, ...sVal, accuracy: acc };
  });

  const sortedByAccuracy = [...calculatedStats].sort((a, b) => b.accuracy - a.accuracy);
  const strongList = sortedByAccuracy.filter(s => s.accuracy >= 70).map(s => s.name);
  const weakList = sortedByAccuracy.filter(s => s.accuracy < 50).map(s => s.name);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            soundFx.playClick(500);
            onBack();
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm cursor-pointer"
        >
          ← Dashboard
        </button>
        <h2 className="text-2xl font-black text-white flex items-center gap-2">
          <BarChart className="w-6 h-6 text-indigo-400" /> Progress & Reports
        </h2>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Accuracy */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-white/5 flex flex-col gap-1 shadow-md">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Accuracy</span>
          <span className="text-2xl font-black text-emerald-400 flex items-baseline gap-0.5">
            {accuracy}<span className="text-xs text-emerald-500 font-normal">%</span>
          </span>
          <p className="text-[10px] text-slate-400">Target score is 80%</p>
        </div>

        {/* Total Solved */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-white/5 flex flex-col gap-1 shadow-md">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Solved</span>
          <span className="text-2xl font-black text-indigo-400">
            {total} <span className="text-xs text-slate-500 font-normal">quests</span>
          </span>
          <p className="text-[10px] text-slate-400">Correct: {correct} / Wrong: {wrong}</p>
        </div>

        {/* Speed */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-white/5 flex flex-col gap-1 shadow-md">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Average Speed</span>
          <span className="text-2xl font-black text-amber-400 flex items-baseline gap-0.5">
            {avgSpeed}<span className="text-xs text-slate-500 font-normal">s</span>
          </span>
          <p className="text-[10px] text-slate-400">Response reaction time</p>
        </div>

        {/* Learning Tier */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-white/5 flex flex-col gap-1 shadow-md">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Learning Tier</span>
          <span className="text-lg font-black text-purple-400 truncate flex items-center gap-1">
            <Award className="w-4 h-4 text-purple-400" />
            {total >= 100 ? 'Math Master' : total >= 30 ? 'Adept Solver' : 'Beginner'}
          </span>
          <p className="text-[10px] text-slate-400">Level up by solving quests</p>
        </div>
      </div>

      {/* Subject Breakdown */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-4 shadow-xl">
        <h3 className="text-sm font-black text-white uppercase tracking-widest">Subject Breakdown</h3>
        {calculatedStats.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">No subject reports available yet. Complete a Maths Academy lesson to populate data!</p>
        ) : (
          <div className="flex flex-col gap-4">
            {calculatedStats.map(sub => (
              <div key={sub.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span className="capitalize">{sub.name}</span>
                  <span>{sub.correct} / {sub.solved} ({sub.accuracy}%)</span>
                </div>
                <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${sub.accuracy}%` }}
                    className="h-full rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Strong vs Weak Areas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Strong Areas */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-emerald-500/10 flex flex-col gap-3 shadow-md">
          <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4" /> Strong Topics (70%+)
          </h4>
          {strongList.length === 0 ? (
            <p className="text-xs text-slate-500">Solve more exercises with high accuracy to list topics here.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {strongList.map(s => (
                <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 text-xs font-bold capitalize border border-emerald-500/20">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Weak Areas */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-rose-500/10 flex flex-col gap-3 shadow-md">
          <h4 className="text-xs font-black text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" /> Weak Topics (&lt;50%)
          </h4>
          {weakList.length === 0 ? (
            <p className="text-xs text-slate-500">None detected. Good work keeping your scores high!</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {weakList.map(s => (
                <span key={s} className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-300 text-xs font-bold capitalize border border-rose-500/20">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
