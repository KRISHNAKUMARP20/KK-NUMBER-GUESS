import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Coins, Lightbulb, Lock, Check, Sparkles, ShoppingBag } from 'lucide-react';
import { PlayerProfile } from '../types';
import { SHOP_AVATAR_ITEMS, HINT_PACK_ITEMS } from '../utils/rewards';
import { soundFx } from '../utils/audio';

interface RewardsShopViewProps {
  profile: PlayerProfile;
  onBuyAvatar: (emoji: string, cost: number) => void;
  onEquipAvatar: (emoji: string) => void;
  onBuyHints: (tokens: number, cost: number) => void;
  onBack: () => void;
}

export const RewardsShopView: React.FC<RewardsShopViewProps> = ({
  profile,
  onBuyAvatar,
  onEquipAvatar,
  onBuyHints,
  onBack,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const unlockedSet = new Set(profile.unlockedAvatars || []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2600);
  };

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
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs font-black text-amber-300">
            <Lightbulb className="w-4 h-4" /> {profile.hintTokens ?? 0} Hints
          </div>
          <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/30 px-3 py-1.5 rounded-xl text-xs font-black text-yellow-300">
            <Coins className="w-4 h-4" /> {profile.coins} Coins
          </div>
        </div>
      </div>

      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-black uppercase tracking-widest mb-2">
          <ShoppingBag className="w-3.5 h-3.5" /> Rewards Store
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white">Spend Earned Coins</h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Earn Coins by winning Number Guess levels, Maths Academy quizzes, and Daily Challenges.
        </p>
      </div>

      {notice && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-bold text-center"
        >
          {notice}
        </motion.div>
      )}

      {/* Hint Tokens Section */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#0B0E14]/95 border border-white/10 shadow-xl flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base font-black text-white">Logic Hint Tokens</h3>
              <p className="text-xs text-slate-400">
                Use a Hint Token inside Number Guess levels to narrow the target range.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {HINT_PACK_ITEMS.map(item => {
            const canAfford = profile.coins >= item.cost;
            return (
              <motion.div
                key={item.id}
                whileHover={{ y: -2 }}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between gap-3 relative overflow-hidden"
              >
                {item.badge && (
                  <span className="self-start text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {item.badge}
                  </span>
                )}
                <div>
                  <div className="text-2xl mb-1">💡 ×{item.tokens}</div>
                  <div className="text-sm font-black text-white">{item.name}</div>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => {
                    soundFx.playCorrect();
                    onBuyHints(item.tokens, item.cost);
                    flashNotice(`Added +${item.tokens} Hint Token${item.tokens > 1 ? 's' : ''} to your bag!`);
                  }}
                  className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    canAfford
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:brightness-110 shadow-md'
                      : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5" /> {item.cost} Coins
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bonus Mascots Section */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#0B0E14]/95 border border-white/10 shadow-xl flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <div>
            <h3 className="text-base font-black text-white">Exclusive Hero Mascots</h3>
            <p className="text-xs text-slate-400">
              Unlock rare avatars and equip them across your profile and lobby card.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SHOP_AVATAR_ITEMS.map(item => {
            const unlocked = unlockedSet.has(item.emoji);
            const equipped = profile.avatar === item.emoji;
            const canAfford = profile.coins >= item.cost;

            return (
              <motion.div
                key={item.emoji}
                whileHover={{ y: -2 }}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition ${
                  equipped
                    ? 'bg-purple-500/15 border-purple-400/50'
                    : unlocked
                    ? 'bg-emerald-500/10 border-emerald-500/25'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="text-4xl">{item.emoji}</div>
                  {equipped ? (
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/40">
                      Equipped
                    </span>
                  ) : unlocked ? (
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Owned
                    </span>
                  ) : (
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-black/40 text-slate-400 border border-white/10 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="text-sm font-black text-white">{item.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                </div>

                {equipped ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2 rounded-xl text-xs font-black bg-purple-500/20 text-purple-200 border border-purple-500/30 cursor-default"
                  >
                    Currently Active
                  </button>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick(650);
                      onEquipAvatar(item.emoji);
                      flashNotice(`Equipped ${item.name} ${item.emoji}!`);
                    }}
                    className="w-full py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white transition cursor-pointer"
                  >
                    Equip Mascot
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => {
                      soundFx.playCorrect();
                      onBuyAvatar(item.emoji, item.cost);
                      flashNotice(`Unlocked & equipped ${item.name} ${item.emoji}!`);
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      canAfford
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:brightness-110 shadow-md'
                        : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5" /> Unlock ({item.cost})
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RewardsShopView;
