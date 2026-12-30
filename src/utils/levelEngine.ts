import { LevelConfig } from '../types';

export const TOTAL_LEVELS = 10000;

export type GuessCategory = 'easy' | 'medium' | 'hard' | 'extreme';

export const CATEGORY_CONFIG: Record<
  GuessCategory,
  { totalLevels: number; minRange: number; maxRange: number; maxHearts: number; timerSeconds?: number }
> = {
  easy: { totalLevels: 50, minRange: 1, maxRange: 50, maxHearts: 8 },
  medium: { totalLevels: 250, minRange: 1, maxRange: 250, maxHearts: 6 },
  hard: { totalLevels: 1000, minRange: 1, maxRange: 1000, maxHearts: 5 },
  extreme: { totalLevels: 5000, minRange: 1, maxRange: 5000, maxHearts: 5, timerSeconds: 45 },
};

export function buildCategoryLevelConfig(diff: GuessCategory, levelNumber = 1): LevelConfig {
  const cfg = CATEGORY_CONFIG[diff];
  const clampedLevel = Math.max(1, Math.min(cfg.totalLevels, levelNumber));
  const targetNumber = Math.floor(Math.random() * cfg.maxRange) + cfg.minRange;
  const isBoss = diff === 'extreme' || clampedLevel % 25 === 0 || clampedLevel === cfg.totalLevels;
  return {
    levelNumber: clampedLevel,
    minRange: cfg.minRange,
    maxRange: cfg.maxRange,
    targetNumber,
    maxHearts: cfg.maxHearts,
    isBoss,
    timerSeconds: cfg.timerSeconds,
    category: diff,
  };
}

export function generateLevelConfig(levelNumber: number): LevelConfig {
  const clampedLevel = Math.max(1, Math.min(TOTAL_LEVELS, levelNumber));

  // Every 25th level (and the final level) is a boss
  const isBoss = clampedLevel % 25 === 0 || clampedLevel === TOTAL_LEVELS;

  // Fixed challenge: every level gives exactly 5 hearts
  const maxHearts = 5;

  // Fresh random mystery number every time (changes on refresh/retry/next)
  const targetNumber = Math.floor(Math.random() * 1000) + 1;

  return {
    levelNumber: clampedLevel,
    minRange: 1,
    maxRange: 1000,
    targetNumber,
    maxHearts,
    isBoss,
  };
}

/**
 * Proximity flavor text: how close the guess was to the target.
 */
export function getProximity(guess: number, target: number): 'BURNING' | 'HOT' | 'WARM' | 'COOL' | 'COLD' | 'FREEZING' {
  const diff = Math.abs(guess - target);
  if (diff === 0) return 'BURNING';
  if (diff <= 2) return 'BURNING';
  if (diff <= 5) return 'HOT';
  if (diff <= 15) return 'WARM';
  if (diff <= 50) return 'COOL';
  if (diff <= 150) return 'COLD';
  return 'FREEZING';
}

/**
 * Deterministic riddle-style CLUE for a level: sentences that describe the
 * secret number itself (parity, digit sum, divisibility, perfect square...).
 * Same level always yields the same clue.
 */
export function getLevelClue(target: number): string {
  const parity = target % 2 === 0 ? 'even' : 'odd';
  const half = target <= 500 ? 'first half' : 'second half';

  const facts: string[] = [];

  // Always-available facts
  const digitSum = String(target)
    .split('')
    .reduce((acc, d) => acc + Number(d), 0);
  facts.push(`My digits add up to ${digitSum}`);
  facts.push(`My last digit is ${target % 10}`);

  // Hundreds window hint
  const lower = Math.floor((target - 1) / 100) * 100;
  const upper = lower + 100;
  facts.push(`Found between ${lower === 0 ? 1 : lower} and ${upper}`);

  // Conditional facts
  if (target % 25 === 0) facts.push('A clean multiple of 25');
  else if (target % 10 === 0) facts.push('Ends with a proud zero');
  else if (target % 5 === 0) facts.push('Divisible by 5');
  if (target % 3 === 0) facts.push('The number 3 divides me perfectly');
  else if (target % 7 === 0) facts.push('Seven divides me evenly');
  const sqrt = Math.floor(Math.sqrt(target));
  if (sqrt * sqrt === target) facts.push(`A perfect square (${sqrt} × ${sqrt})`);
  const reversed = String(target).split('').reverse().join('');
  if (target > 10 && String(target) === reversed) facts.push('Reads the same backwards — a palindrome');

  // Deterministically pick two different facts using the target as seed
  const i1 = target % facts.length;
  let i2 = (i1 + 1 + (Math.floor(target / 7) % (facts.length - 1))) % facts.length;
  if (i2 === i1) i2 = (i1 + 1) % facts.length;

  const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

  return (
    `I am an ${parity} number hiding in the ${half} of 1–1000. ` +
    `${facts[i1]}, and ${lowerFirst(facts[i2])}.`
  );
}
