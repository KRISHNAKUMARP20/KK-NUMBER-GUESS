export interface LevelConfig {
  levelNumber: number;
  minRange: number;
  maxRange: number;
  targetNumber: number;
  maxHearts: number;
  isBoss: boolean;
}

export interface GuessRecord {
  guess: number;
  feedback: 'HIGH' | 'LOW' | 'CORRECT';
}

export interface PlayerProfile {
  highestLevelUnlocked: number;
  wins: number;
  losses: number;
}
