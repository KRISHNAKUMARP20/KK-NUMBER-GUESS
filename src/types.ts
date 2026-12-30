export interface LevelConfig {
  levelNumber: number;
  minRange: number;
  maxRange: number;
  targetNumber: number;
  maxHearts: number;
  isBoss: boolean;
  timerSeconds?: number;
  category?: 'easy' | 'medium' | 'hard' | 'extreme';
}

export interface GuessRecord {
  guess: number;
  feedback: 'HIGH' | 'LOW' | 'CORRECT';
}

export interface GameHistoryItem {
  gameType: 'number-guess' | 'maths' | 'brain';
  mode?: string;
  score: number;
  timestamp: string;
  won: boolean;
  details?: string;
}

export interface ProgressStats {
  totalQuestionsSolved: number;
  correctAnswers: number;
  wrongAnswers: number;
  averageSpeedSeconds: number;
  strongAreas: string[];
  weakAreas: string[];
  subjectStats: {
    [subject: string]: {
      solved: number;
      correct: number;
      totalTimeSeconds: number;
    };
  };
}

export interface PlayerProfile {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  level: number;
  stars: number;
  coins: number;
  streak: number;
  lastPlayedDate: string; // YYYY-MM-DD
  lastDailyCompletedAt?: number; // epoch ms for 24h cooldown
  highestLevelUnlocked: number;
  wins: number;
  losses: number;
  history: GameHistoryItem[];
  achievements: string[]; // unlocked achievement IDs
  unlockedAvatars: string[];
  hintTokens: number;
  completedCategories: ('easy' | 'medium' | 'hard' | 'extreme')[];
  categoryProgress: {
    easy: number;
    medium: number;
    hard: number;
    extreme: number;
  };
  progress: ProgressStats;
  parentPin: string;
  screenTimeLimitMinutes: number; // parent control
  soundEnabled: boolean;
  musicEnabled: boolean;
  darkMode: boolean;
  language: 'en' | 'ta' | 'ml' | 'hi';
  dateOfBirth?: string;
  allowedBrowsers?: string[];
  restrictedBrowserAccess?: boolean;
}
