
export type MissionStatus = 'locked' | 'available' | 'completed';
export type ThemeType = 'retro' | 'neon' | 'galaxy' | 'terminal';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ContentType = 'QUIZ' | 'HACKER_DEF' | 'DEEPFAKE' | 'MAIL_GUARD';
export type ContentStatus = 'ACTIVE' | 'DRAFT' | 'DEPRECATED' | 'NEEDS_REVIEW';

export type UserRole = 'player' | 'moderator' | 'admin';
export type UserStatus = 'active' | 'suspended' | 'banned';

export interface ScoreRecord {
  id: string;
  username: string;
  gameId: string;
  gameTitle: string;
  score: number;
  difficulty: Difficulty;
  timestamp: number;
}

export interface UserActivity {
  id: string;
  username: string;
  type: 'REGISTRATION' | 'LOGIN' | 'LOGOUT' | 'GAME_START' | 'GAME_FINISH' | 'PWD_RESET' | 'STATUS_CHANGE' | 'ROLE_CHANGE' | 'SCORE_ADJUST';
  details: string;
  timestamp: number;
  ip?: string;
  device?: string;
}

export interface UserStats {
  hackerVsDefender: number;
  deepfakeDefender: number;
  cyberQuiz: number;
  mailGuard: number;
  accuracy: number;
  totalPlayTime: number; 
  lastLogin: number;
  registrationDate: number;
  bestStreak: number;
  totalSessions: number;
  failedAttempts: number;
  lockoutUntil?: number;
  lastPlayedGame?: string;
}

export interface User {
  username: string;
  role: UserRole;
  theme: ThemeType;
  isMuted: boolean;
  score: number;
  status: UserStatus;
  stats: UserStats;
  passwordHash?: string;
  forcePasswordChange?: boolean;
}

export interface AdminLog {
  id: string;
  adminUsername: string;
  action: 'LOGIN' | 'LOGOUT' | 'BLOCK' | 'UNBLOCK' | 'RESET_SCORE' | 'RESET_PROGRESS' | 'DELETE' | 'DATASET_UPLOAD' | 'DATASET_DELETE' | 'SCORE_ADJUST' | 'ROLE_CHANGE' | 'STATUS_CHANGE' | 'PWD_RESET_FORCE' | 'CONFIG_CHANGE' | 'QUESTION_CREATE' | 'QUESTION_UPDATE' | 'QUESTION_DELETE' | 'QUESTION_TOGGLE' | 'GAME_TOGGLE' | 'SESSION_RESET' | 'REGISTRATION' | 'GAME_FINISH';
  targetUser: string;
  timestamp: number;
  details?: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: Difficulty;
  type: ContentType;
  isEnabled?: boolean;
  tags?: string[];
  stats?: {
    attempted: number;
    wrong: number;
  };
}

export interface DatasetItem {
  id: string;
  name: string;
  type: 'Attack' | 'Defense' | 'Image' | 'Video';
  path: string;
  difficulty: Difficulty;
  isEnabled: boolean;
}

export interface DeepfakeAsset {
  id: string;
  filename: string;
  dataUrl: string; 
  label: 'AI-Generated' | 'Real Image';
  difficulty: Difficulty;
  description: string;
  isEnabled: boolean;
  uploadedAt: number;
}

export interface SystemConfig {
  gamesEnabled: {
    'game-1': boolean; 
    'game-2': boolean; 
    'game-3': boolean; 
    'game-4': boolean; 
  };
  defaultDifficulties: {
    'game-1': Difficulty;
    'game-2': Difficulty;
    'game-3': Difficulty;
    'game-4': Difficulty;
  };
  globalHintsEnabled: boolean;
  globalSoundEnabled: boolean;
  leaderboardEnabled: boolean;
  registrationEnabled: boolean;
  dynamicDeepfakeEnabled: boolean;
  ultraFastMode: boolean;
  preloadBufferSize: number;
  cacheDurationMinutes: number;
}

export interface AnalyticsData {
  totalUsers: number;
  activeToday: number;
  totalSessions: number;
  avgAccuracy: number;
  avgScore: number;
  mostFailedQuestion?: string;
  gamePopularity: Array<{ name: string; plays: number }>;
  accuracyTrend: Array<{ date: string; accuracy: number }>;
  difficultyPerformance: Array<{ level: string; success: number }>;
  topicWeaknesses: Array<{ topic: string; errorRate: number }>;
  // Dynamic fields for Ultra Fast analytics
  deepfakeImagesGenerated?: number;
  activeSessions?: number;
  aiResponseTime?: number;
  lastUpdated?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PhishingScenario {
  sender: string;
  subject: string;
  body: string;
  isPhish: boolean;
  redFlags: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  rank: number;
  accuracy: number;
}

export interface GameResult {
  gameId: string;
  score: number;
  accuracy: number;
  timeSpent: number;
  bonusPoints: number;
  streak: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  category: 'matching' | 'media' | 'quiz' | 'chat';
  difficulty: Difficulty;
  points: number;
  status: MissionStatus;
  icon: string;
}
