export interface ShopAvatarItem {
  emoji: string;
  name: string;
  desc: string;
  cost: number;
}

export const STARTER_AVATARS: string[] = [
  '🦁', '🐼', '🦊', '🐨', '🦄', '🦖', '🐙', '🐸', '🐱', '🐶',
];

export const SHOP_AVATAR_ITEMS: ShopAvatarItem[] = [
  { emoji: '🐉', name: 'Dragon Sage', desc: 'Ancient guardian of logic puzzles.', cost: 60 },
  { emoji: '🦉', name: 'Wise Owl', desc: 'Sharp eyes for tricky patterns.', cost: 80 },
  { emoji: '🤖', name: 'Robo Genius', desc: 'Built for lightning-fast calculation.', cost: 100 },
  { emoji: '👾', name: 'Pixel Master', desc: 'Retro arcade champion mascot.', cost: 120 },
  { emoji: '🚀', name: 'Astro Explorer', desc: 'Soar past Level 1,000 in style.', cost: 150 },
  { emoji: '👑', name: 'MindForge Crown', desc: 'Royal emblem of the 10,000-level club.', cost: 220 },
];

export const ALL_AVATARS: string[] = [
  ...STARTER_AVATARS,
  ...SHOP_AVATAR_ITEMS.map(item => item.emoji),
];

export interface HintPackItem {
  id: string;
  name: string;
  tokens: number;
  cost: number;
  badge?: string;
}

export const HINT_PACK_ITEMS: HintPackItem[] = [
  { id: 'hint-1', name: '1x Hint Token', tokens: 1, cost: 25 },
  { id: 'hint-3', name: '3x Hint Pack', tokens: 3, cost: 60, badge: 'Save 15' },
  { id: 'hint-5', name: '5x Hint Mega Pack', tokens: 5, cost: 90, badge: 'Best Value' },
];
