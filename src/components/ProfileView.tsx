import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Stars, Coins, Flame, Award, Edit } from 'lucide-react';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';
import { ALL_AVATARS, SHOP_AVATAR_ITEMS, STARTER_AVATARS } from '../utils/rewards';
import { t } from '../utils/i18n';

interface ProfileViewProps {
  profile: PlayerProfile;
  onUpdateProfile: (name: string, avatar: string) => void;
  onBack: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onUpdateProfile,
  onBack,
}) => {
  const [name, setName] = useState<string>(profile.name);
  const [selectedAvatar, setSelectedAvatar] = useState<string>(profile.avatar);

  const save = () => {
    soundFx.playClick(800);
    onUpdateProfile(name.trim() || 'Hero', selectedAvatar);
    alert('Profile saved!');
  };

  const xpNeeded = profile.level * 100;
  const xpPercent = Math.min(100, Math.round((profile.xp / xpNeeded) * 100));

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
          ← Dashboard
        </button>
        <h2 className="text-2xl font-black text-white flex items-center gap-2">
          <User className="w-6 h-6 text-purple-400" /> Student Profile
        </h2>
      </div>

      {/* Profile Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 shadow-xl flex flex-col items-center gap-5 relative overflow-hidden">
        <div className="absolute top-[-20%] right-[-20%] w-48 h-48 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
        
        {/* Large Emoji Avatar */}
        <motion.div
          animate={{ scale: [1, 1.05, 1], rotate: [0, 2, -2, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="w-24 h-24 rounded-full bg-slate-850 flex items-center justify-center text-5xl shadow-inner border border-white/10 relative"
        >
          {selectedAvatar}
        </motion.div>

        {/* Level Badge */}
        <div className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-xs font-black text-white tracking-widest uppercase shadow-md">
          Level {profile.level} Learner
        </div>

        {/* XP Slider Bar */}
        <div className="w-full">
          <div className="flex justify-between text-xs text-slate-400 font-bold mb-1">
            <span>XP: {profile.xp} / {xpNeeded}</span>
            <span>{xpPercent}%</span>
          </div>
          <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-white/5">
            <div
              style={{ width: `${xpPercent}%` }}
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 shadow-[0_0_8px_rgba(99,102,241,0.7)]"
            />
          </div>
        </div>
      </div>

      {/* Edit fields */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-5 shadow-xl">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
            Nickname
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Type your nickname..."
            className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white font-bold focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
            {t(profile.language, 'selectMascot')}
          </label>
          <div className="grid grid-cols-5 sm:grid-cols-8 gap-2.5">
            {ALL_AVATARS.map(emoji => {
              const unlockedSet = new Set(profile.unlockedAvatars || STARTER_AVATARS);
              const isUnlocked = unlockedSet.has(emoji);
              const shopItem = SHOP_AVATAR_ITEMS.find(item => item.emoji === emoji);
              return (
                <button
                  key={emoji}
                  type="button"
                  disabled={!isUnlocked}
                  title={
                    isUnlocked
                      ? shopItem?.name || 'Starter Mascot'
                      : `${shopItem?.name || 'Bonus Mascot'} — Unlock in Rewards Shop (${shopItem?.cost ?? 0} Coins)`
                  }
                  onClick={() => {
                    if (!isUnlocked) return;
                    soundFx.playClick(600);
                    setSelectedAvatar(emoji);
                  }}
                  className={`relative w-12 h-12 rounded-xl flex items-center justify-center text-2xl border transition-all ${
                    !isUnlocked
                      ? 'bg-black/25 border-white/5 opacity-45 cursor-not-allowed'
                      : selectedAvatar === emoji
                      ? 'bg-indigo-600/30 border-indigo-500 scale-110 shadow-lg cursor-pointer'
                      : 'bg-black/40 border-white/10 hover:bg-black/60 cursor-pointer'
                  }`}
                >
                  <span>{emoji}</span>
                  {!isUnlocked && (
                    <span className="absolute -bottom-1 -right-1 text-[10px] bg-slate-900 rounded-full px-1 border border-white/10">
                      🔒
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Locked mascots (🔒) can be unlocked with earned Coins in the Rewards Shop.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={save}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-900/40 hover:brightness-110 cursor-pointer"
        >
          Save Profile Mascot
        </motion.button>
      </div>
    </div>
  );
};
export default ProfileView;
