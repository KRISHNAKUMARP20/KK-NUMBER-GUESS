import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, Key, Search, Trash2, ArrowLeft, Database, Wifi, UserCheck, Award } from 'lucide-react';
import { getAllProfilesFromSupabase, deleteProfileFromSupabase, supabase } from '../utils/supabaseClient';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';

interface AdminModeViewProps {
  onBack: () => void;
}

export const AdminModeView: React.FC<AdminModeViewProps> = ({ onBack }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const [profiles, setProfiles] = useState<Partial<PlayerProfile>[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'KRISHNA' && password === 'krishnakumar@#$12') {
      soundFx.playCorrect();
      setIsLoggedIn(true);
      setLoginError(false);
      fetchProfiles();
    } else {
      soundFx.playHeartLoss();
      setLoginError(true);
      setTimeout(() => setLoginError(false), 800);
    }
  };

  const fetchProfiles = async () => {
    setLoading(true);
    const localProfiles: any[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('kk_user_')) {
        try {
          const parsed = JSON.parse(localStorage.getItem(key) || '');
          if (parsed && parsed.name) {
            localProfiles.push(parsed);
          }
        } catch {
          // ignore invalid JSON
        }
      }
    }

    const cloudData = await getAllProfilesFromSupabase();
    const mergedMap = new Map<string, any>();
    for (const p of localProfiles) {
      mergedMap.set(p.id || p.name, p);
    }
    if (cloudData) {
      for (const p of cloudData) {
        mergedMap.set(p.id || p.name, p);
      }
    }
    setProfiles(Array.from(mergedMap.values()));
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this student profile from the database?')) return;
    soundFx.playClick(600);
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith('kk_user_')) {
        try {
          const parsed = JSON.parse(localStorage.getItem(key) || '');
          if (parsed?.id === id || parsed?.name === id) {
            localStorage.removeItem(key);
          }
        } catch {
          // ignore
        }
      }
    }
    await deleteProfileFromSupabase(id);
    setProfiles(prev => prev.filter(p => p.id !== id));
  };

  const filteredProfiles = profiles.filter(p =>
    (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.id || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isLoggedIn) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-3xl bg-slate-900 border border-white/10 shadow-2xl flex flex-col gap-6"
        >
          <div className="text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-white">Admin Authentication</h1>
            <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">
              Authorized personnel only
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Admin Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter username"
                className={`w-full px-4 py-3 rounded-xl bg-black border text-white focus:outline-none font-bold ${
                  loginError ? 'border-rose-500 animate-shake' : 'border-white/10 focus:border-indigo-500'
                }`}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className={`w-full px-4 py-3 rounded-xl bg-black border text-white focus:outline-none font-mono ${
                  loginError ? 'border-rose-500 animate-shake' : 'border-white/10 focus:border-indigo-500'
                }`}
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 font-bold text-center">
                ❌ Invalid admin username or password!
              </p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-3.5 mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest transition cursor-pointer shadow-lg shadow-indigo-900/20"
            >
              Sign In
            </motion.button>
          </form>

          <button
            onClick={onBack}
            className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition uppercase tracking-wider cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Welcome Page
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 my-4 flex flex-col gap-6 rounded-3xl bg-gradient-to-br from-rose-950/60 via-slate-950/90 to-amber-950/40 border border-rose-500/25 shadow-2xl shadow-rose-950/40 backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            🛠️ Admin Database Dashboard
          </h1>
          <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">
            Manage profiles and inspect Supabase synchronization
          </p>
        </div>
        <button
          onClick={() => {
            soundFx.playClick(500);
            setIsLoggedIn(false);
            setUsername('');
            setPassword('');
          }}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-widest transition cursor-pointer flex items-center gap-2 border border-white/5"
        >
          <Key className="w-3.5 h-3.5" /> Log Out
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Supabase Status
            </span>
            <div className="text-lg font-extrabold text-white flex items-center gap-1.5 mt-0.5">
              {supabase ? 'Connected' : 'Offline'}
            </div>
          </div>
          <div className={`p-3 rounded-xl ${supabase ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
            <Wifi className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Total Student Records
            </span>
            <div className="text-2xl font-black text-white mt-0.5">
              {profiles.length}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Top Student
            </span>
            <div className="text-lg font-extrabold text-white mt-0.5 truncate max-w-[180px]">
              {profiles.length > 0
                ? profiles.reduce((prev, curr) => (curr.xp || 0) > (prev.xp || 0) ? curr : prev).name || 'None'
                : 'None'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 shadow-xl flex flex-col gap-6">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-black border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 font-bold"
            />
          </div>

          <button
            onClick={fetchProfiles}
            disabled={loading}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-widest transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Database className="w-4 h-4 animate-pulse" />
            {loading ? 'Refreshing...' : 'Refresh Records'}
          </button>
        </div>

        {/* Table container */}
        <div className="overflow-x-auto rounded-2xl border border-white/5 bg-black/40">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-white/5 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                <th className="py-4 px-5">Mascot</th>
                <th className="py-4 px-5">Student Details</th>
                <th className="py-4 px-5">DOB</th>
                <th className="py-4 px-5 text-center">XP</th>
                <th className="py-4 px-5 text-center">Stars</th>
                <th className="py-4 px-5 text-center">Coins</th>
                <th className="py-4 px-5 text-center">Level</th>
                <th className="py-4 px-5 text-center">Wins/Losses</th>
                <th className="py-4 px-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-bold text-sm text-slate-300">
              {filteredProfiles.length > 0 ? (
                filteredProfiles.map(p => (
                  <tr key={p.id} className="hover:bg-white/2 transition">
                    <td className="py-3.5 px-5 text-2xl">{p.avatar}</td>
                    <td className="py-3.5 px-5">
                      <div className="text-white font-black">{p.name || 'Anonymous'}</div>
                      <div className="text-[10px] text-slate-500 font-mono select-all">{p.id}</div>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs">{p.dateOfBirth || '-'}</td>
                    <td className="py-3.5 px-5 text-center text-indigo-400">{p.xp}</td>
                    <td className="py-3.5 px-5 text-center text-amber-400">⭐ {p.stars}</td>
                    <td className="py-3.5 px-5 text-center text-yellow-400">🪙 {p.coins}</td>
                    <td className="py-3.5 px-5 text-center text-emerald-400">Lv {p.level}</td>
                    <td className="py-3.5 px-5 text-center text-slate-400 font-mono text-xs">
                      🏆 {p.wins || 0} / 💀 {p.losses || 0}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <button
                        onClick={() => p.id && handleDelete(p.id)}
                        className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition cursor-pointer"
                        title="Delete profile"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500 font-bold">
                    No student records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
