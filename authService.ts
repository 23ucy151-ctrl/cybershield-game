
import { User, AdminLog, UserStats, UserRole, UserStatus, UserActivity, Question, DatasetItem, SystemConfig, DeepfakeAsset } from "../types";

const USERS_KEY = 'cyber_shield_users_v4';
const SESSION_KEY = 'cyber_shield_session_v4';
const LOGS_KEY = 'cyber_shield_admin_logs_v1';
const ACTIVITY_KEY = 'cyber_shield_activity_v1';
const QUESTIONS_KEY = 'cyber_shield_questions_v1';
const DATASETS_KEY = 'cyber_shield_datasets_v1';
const CONFIG_KEY = 'cyber_shield_config_v1';
const DEEPFAKE_ASSETS_KEY = 'cyber_shield_deepfake_assets_v1';
const LOCKOUT_KEY = 'cyber_shield_admin_lockout';

const DEFAULT_STATS: UserStats = {
  hackerVsDefender: 0,
  deepfakeDefender: 0,
  cyberQuiz: 0,
  mailGuard: 0,
  accuracy: 0,
  totalPlayTime: 0,
  lastLogin: Date.now(),
  registrationDate: Date.now(),
  bestStreak: 0,
  totalSessions: 0,
  failedAttempts: 0
};

const DEFAULT_CONFIG: SystemConfig = {
  gamesEnabled: {
    'game-1': true,
    'game-2': true,
    'game-3': true,
    'game-4': true
  },
  defaultDifficulties: {
    'game-1': 'Medium',
    'game-2': 'Hard',
    'game-3': 'Easy',
    'game-4': 'Medium'
  },
  globalHintsEnabled: true,
  globalSoundEnabled: true,
  leaderboardEnabled: true,
  registrationEnabled: true,
  dynamicDeepfakeEnabled: true,
  ultraFastMode: true,
  preloadBufferSize: 1, // Multiplier: 1x (Easy: 3, Med: 4, Hard: 5 base)
  cacheDurationMinutes: 5
};

export async function hashPassword(password: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(password);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// --- USER MANAGEMENT ---
export function getUsers(): User[] {
  const data = localStorage.getItem(USERS_KEY);
  if (data) return JSON.parse(data);
  
  const defaultAdmin: any = {
    username: 'admin',
    passwordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', // 'admin'
    role: 'admin',
    score: 0,
    theme: 'terminal',
    isMuted: false,
    status: 'active',
    stats: { ...DEFAULT_STATS, registrationDate: Date.now() }
  };
  localStorage.setItem(USERS_KEY, JSON.stringify([defaultAdmin]));
  return [defaultAdmin];
}

export function saveUser(user: any) {
  const users = getUsers();
  const index = users.findIndex(u => u.username === user.username);
  
  // Log registration if it's a new user
  if (index < 0) {
    addLog('SYSTEM', 'REGISTRATION', user.username, 'New operative enrollment detected');
  }

  if (index >= 0) {
    const existing = users[index] as any;
    users[index] = { ...existing, ...user, stats: { ...existing.stats, ...(user.stats || {}) } };
  } else {
    users.push(user);
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function resetPlayerScore(admin: string, username: string) {
  const users = getUsers();
  const index = users.findIndex(u => u.username === username);
  if (index >= 0) {
    users[index].score = 0;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    addLog(admin, 'SCORE_ADJUST', username, 'Reset individual player score');
  }
}

export function resetAllScores(admin: string) {
  const users = getUsers();
  const updatedUsers = users.map(u => ({ ...u, score: 0 }));
  localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
  addLog(admin, 'RESET_SCORE', 'ALL_PLAYERS', 'Global score wipe');
}

// --- DEEPFAKE ASSET MANAGEMENT ---
export function getDeepfakeAssets(): DeepfakeAsset[] {
  const data = localStorage.getItem(DEEPFAKE_ASSETS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveDeepfakeAsset(admin: string, asset: DeepfakeAsset) {
  const assets = getDeepfakeAssets();
  const index = assets.findIndex(a => a.id === asset.id);
  if (index >= 0) assets[index] = asset;
  else assets.push(asset);
  localStorage.setItem(DEEPFAKE_ASSETS_KEY, JSON.stringify(assets));
  addLog(admin, 'DATASET_UPLOAD', 'SYSTEM', `Uploaded deepfake image: ${asset.filename} (${asset.label})`);
}

export function deleteDeepfakeAsset(admin: string, id: string) {
  const assets = getDeepfakeAssets().filter(a => a.id !== id);
  localStorage.setItem(DEEPFAKE_ASSETS_KEY, JSON.stringify(assets));
  addLog(admin, 'DATASET_DELETE', 'SYSTEM', `Deleted deepfake asset: ${id}`);
}

export function toggleDeepfakeAssetStatus(admin: string, id: string) {
  const assets = getDeepfakeAssets();
  const index = assets.findIndex(a => a.id === id);
  if (index >= 0) {
    assets[index].isEnabled = !assets[index].isEnabled;
    localStorage.setItem(DEEPFAKE_ASSETS_KEY, JSON.stringify(assets));
    addLog(admin, 'CONFIG_CHANGE', 'SYSTEM', `Toggled deepfake status for ${id}`);
  }
}

// --- QUESTION MANAGEMENT ---
export function getQuestions(): Question[] {
  const data = localStorage.getItem(QUESTIONS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveQuestion(admin: string, question: Question) {
  const questions = getQuestions();
  const index = questions.findIndex(q => q.id === question.id);
  if (index >= 0) {
    questions[index] = { ...questions[index], ...question };
    addLog(admin, 'QUESTION_UPDATE', 'SYSTEM', `Updated question: ${question.text.substring(0, 20)}...`);
  } else {
    questions.push({ ...question, isEnabled: true, stats: { attempted: 0, wrong: 0 } });
    addLog(admin, 'QUESTION_CREATE', 'SYSTEM', `Created question: ${question.text.substring(0, 20)}...`);
  }
  localStorage.setItem(QUESTIONS_KEY, JSON.stringify(questions));
}

export function toggleQuestionStatus(admin: string, id: string) {
  const questions = getQuestions();
  const index = questions.findIndex(q => q.id === id);
  if (index >= 0) {
    questions[index].isEnabled = !questions[index].isEnabled;
    localStorage.setItem(QUESTIONS_KEY, JSON.stringify(questions));
    addLog(admin, 'QUESTION_TOGGLE', 'SYSTEM', `Toggled question ${id} to ${questions[index].isEnabled}`);
  }
}

export function deleteQuestion(admin: string, id: string) {
  const questions = getQuestions().filter(q => q.id !== id);
  localStorage.setItem(QUESTIONS_KEY, JSON.stringify(questions));
  addLog(admin, 'QUESTION_DELETE', 'SYSTEM', `Deleted question ID: ${id}`);
}

// --- SYSTEM CONFIG ---
export function getSystemConfig(): SystemConfig {
  const data = localStorage.getItem(CONFIG_KEY);
  return data ? JSON.parse(data) : DEFAULT_CONFIG;
}

export function updateSystemConfig(admin: string, config: SystemConfig) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  addLog(admin, 'CONFIG_CHANGE', 'SYSTEM', 'Updated system-wide configuration');
}

// --- AUTH LOGIC ---
export function getCurrentUser(): User | null {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
}

export async function loginAttempt(username: string, pass: string): Promise<User> {
  // Check lockout
  const lockoutData = localStorage.getItem(LOCKOUT_KEY);
  if (lockoutData) {
    const { count, until } = JSON.parse(lockoutData);
    if (count >= 5 && Date.now() < until) {
      throw new Error(`SECURITY ALERT: Account locked. Try again in ${Math.ceil((until - Date.now()) / 1000)}s`);
    }
  }

  const users = getUsers();
  const found = users.find(u => u.username === username) as any;
  if (!found) throw new Error("Enforcer Name not found");
  
  const pHash = await hashPassword(pass);
  if (found.passwordHash === pHash) {
    // Reset lockout on success
    localStorage.removeItem(LOCKOUT_KEY);
    
    found.stats.lastLogin = Date.now();
    found.stats.totalSessions = (found.stats.totalSessions || 0) + 1;
    saveUser(found);
    localStorage.setItem(SESSION_KEY, JSON.stringify(found));
    
    // Captured Simulated Session ID for audit
    const sessionToken = Math.random().toString(36).substring(7).toUpperCase();
    const simulatedIp = `192.168.1.${Math.floor(Math.random() * 255)}`;

    addLog(username, 'LOGIN', 'SELF', `Session established [Token: ${sessionToken}]`);

    logActivity({
      username,
      type: 'LOGIN',
      details: `Session Token: ${sessionToken}`,
      ip: simulatedIp
    });
    
    return found;
  }

  // Handle lockout increment
  if (found.role === 'admin') {
    const current = lockoutData ? JSON.parse(lockoutData) : { count: 0, until: 0 };
    const newCount = current.count + 1;
    const newUntil = newCount >= 5 ? Date.now() + 60000 : 0;
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ count: newCount, until: newUntil }));
  }

  throw new Error("Invalid access key");
}

export function logout() {
  const user = getCurrentUser();
  if (user) {
    addLog(user.username, 'LOGOUT', 'SELF', 'Session terminated');
    logActivity({
      username: user.username,
      type: 'LOGOUT',
      details: 'User manually terminated session'
    });
  }

  localStorage.removeItem(SESSION_KEY);
}

export function addLog(admin: string, action: AdminLog['action'], target: string, details?: string) {
  const logs = getLogs();
  const newLog: AdminLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    adminUsername: admin,
    action,
    targetUser: target,
    timestamp: Date.now(),
    details
  };
  logs.unshift(newLog);
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(0, 500)));
}

export function getLogs(): AdminLog[] {
  const data = localStorage.getItem(LOGS_KEY);
  return data ? JSON.parse(data) : [];
}

export function clearLogs(admin: string) {
  localStorage.setItem(LOGS_KEY, JSON.stringify([]));
  addLog(admin, 'SESSION_RESET', 'SYSTEM', 'Admin logs purged by root');
}

/**
 * Safe Admin Logs Generator
 */
export function generateSafeAdminLogs(): AdminLog[] {
  const actions: AdminLog['action'][] = [
    "LOGIN",
    "LOGOUT",
    "REGISTRATION",
    "GAME_FINISH",
    "CONFIG_CHANGE"
  ];

  return Array.from({ length: 5 }).map((_, i) => ({
    id: "LOG-" + (1000 + i),
    adminUsername: "SYSTEM",
    targetUser: "ALL",
    action: actions[i % actions.length],
    timestamp: Date.now() - i * 600000,
    details: "Automated Initialization Pulse"
  }));
}

/**
 * Ultra Safe Loader (Never Fails)
 */
export async function loadAdminLogsSafe(): Promise<AdminLog[]> {
  try {
    const apiCall = (async () => {
      const local = getLogs();
      if (local.length > 0) return local;
      
      const safe = generateSafeAdminLogs();
      localStorage.setItem(LOGS_KEY, JSON.stringify(safe));
      return safe;
    })();

    const result = await Promise.race([
      apiCall,
      new Promise<AdminLog[]>(r => setTimeout(() => r(generateSafeAdminLogs()), 1000))
    ]);
    return result;
  } catch {
    return generateSafeAdminLogs();
  }
}

export function logActivity(activity: Omit<UserActivity, 'id' | 'timestamp' | 'device'>) {
  const logs = getActivityLogs();
  const newLog: UserActivity = {
    ...activity,
    id: `act_${Date.now()}`,
    timestamp: Date.now()
  };
  logs.unshift(newLog);
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(logs.slice(0, 10000)));
}

export function getActivityLogs(): UserActivity[] {
  const data = localStorage.getItem(ACTIVITY_KEY);
  return data ? JSON.parse(data) : [];
}
