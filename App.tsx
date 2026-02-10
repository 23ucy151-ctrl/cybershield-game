
import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { Mission, User, ThemeType, Difficulty, SystemConfig } from './types';
import Dashboard from './pages/Dashboard';
import { 
  getCurrentUser, logout as doLogout, getUsers, saveUser, 
  loginAttempt, logActivity, hashPassword, getSystemConfig, addLog 
} from './services/authService';
import { soundService } from './services/soundService';
import { scoreService } from './services/scoreService';
import { scoreboardService } from './services/scoreboardService';
import { Shield, Loader2, Volume2, VolumeX, Trophy, ShieldAlert, ArrowLeft, Key, User as UserIcon } from 'lucide-react';

// Lazy load modules
const HackerVsDefender = lazy(() => import('./pages/HackerVsDefender'));
const DeepfakeDefender = lazy(() => import('./pages/DeepfakeDefender'));
const PhishingMission = lazy(() => import('./pages/PhishingMission'));
const CyberQuiz = lazy(() => import('./pages/CyberQuiz'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));

const ALL_MISSIONS: Mission[] = [
  { id: 'game-1', title: 'Hacker vs Defender', description: 'Stop digital monsters! Use bubbly shields to bounce attacks.', category: 'matching', difficulty: 'Medium', points: 1500, status: 'available', icon: 'swords' },
  { id: 'game-2', title: 'Deepfake Defender', description: 'Human or robot? Inspect pixels for AI funny business!', category: 'media', difficulty: 'Hard', points: 1000, status: 'available', icon: 'eye' },
  { id: 'game-3', title: 'Cyber IQ', description: 'Fun quiz challenge! Master the net rules and earn big.', category: 'quiz', difficulty: 'Easy', points: 500, status: 'available', icon: 'brain' },
  { id: 'game-4', title: 'Mail Guard', description: 'Sniff out the phishing bait before you click.', category: 'chat', difficulty: 'Medium', points: 800, status: 'available', icon: 'shield' }
];

const LoadingFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-[400px] animate-pulse">
    <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
    <p className="text-indigo-300 font-black uppercase text-xs tracking-widest">Accessing Secure Module...</p>
  </div>
);

const App: React.FC = () => {
  const [view, setView] = useState<'auth' | 'dashboard' | 'game-1' | 'game-2' | 'game-3' | 'game-4' | 'admin' | 'difficulty-selection' | 'leaderboard'>('auth');
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('Medium');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [systemConfig, setSystemConfig] = useState<SystemConfig | null>(null);
  
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    const config = getSystemConfig();
    setSystemConfig(config);
    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
      // Admin sound override
      const shouldMute = !config.globalSoundEnabled ? true : user.isMuted;
      soundService.setMuted(shouldMute);
      setView(user.role === 'admin' ? 'admin' : 'dashboard');
    }
  }, []);

  useEffect(() => {
    document.body.className = currentUser ? `cyber-grid theme-${currentUser.theme}` : 'cyber-grid theme-retro';
  }, [currentUser?.theme]);

  const missions = useMemo(() => {
    if (!systemConfig) return ALL_MISSIONS;
    return ALL_MISSIONS.filter(m => systemConfig.gamesEnabled[m.id as keyof typeof systemConfig.gamesEnabled]);
  }, [systemConfig]);

  const topScorerName = useMemo(() => {
    const allUsers = getUsers();
    if (allUsers.length === 0) return 'None';
    return allUsers.reduce((prev, curr) => (prev.score > curr.score ? prev : curr)).username;
  }, [currentUser?.score]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (authMode === 'login') {
        const user = await loginAttempt(username, password);
        setCurrentUser(user);
        setView(user.role === 'admin' ? 'admin' : 'dashboard');
      } else {
        if (systemConfig && !systemConfig.registrationEnabled) {
          throw new Error("Public enrollment is currently closed by Command.");
        }
        const users = getUsers();
        if (users.some(u => u.username === username)) throw new Error('Enforcer Name already assigned.');
        const pHash = await hashPassword(password);
        
        const now = Date.now();
        const u: any = { 
          username, role: 'player', theme: 'retro', isMuted: false, score: 0, status: 'active',
          passwordHash: pHash,
          stats: { 
            hackerVsDefender: 0, deepfakeDefender: 0, cyberQuiz: 0, mailGuard: 0, 
            accuracy: 0, totalPlayTime: 0, lastLogin: now, registrationDate: now,
            bestStreak: 0, totalSessions: 1, failedAttempts: 0
          }
        };
        saveUser(u);
        
        // Log activity
        logActivity({ username, type: 'REGISTRATION', details: 'Enforcer record created in core database' });
        logActivity({ username, type: 'LOGIN', details: 'First secure uplink established', ip: `192.168.1.${Math.floor(Math.random() * 255)}` });
        
        setCurrentUser(u);
        localStorage.setItem('cyber_shield_session_v4', JSON.stringify(u));
        setView('dashboard');
      }
    } catch (err: any) { 
      setError(err.message || 'Authentication error'); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleStartGame = (id: string) => {
    setSelectedGameId(id);
    scoreService.startSession();
    if (currentUser) {
      logActivity({ username: currentUser.username, type: 'GAME_START', details: `Started mission: ${ALL_MISSIONS.find(m => m.id === id)?.title || id}` });
    }
    // Set default difficulty from config
    const defDifficulty = systemConfig?.defaultDifficulties?.[id as keyof typeof systemConfig.defaultDifficulties] || 'Medium';
    setSelectedDifficulty(defDifficulty);
    setView('difficulty-selection');
  };

  const handleCompleteGame = async (xp: number) => {
    if (currentUser) {
      const missionTitle = ALL_MISSIONS.find(m => m.id === selectedGameId)?.title || 'Unknown';
      
      // PERSISTENT SCOREBOARD RECORDING
      scoreboardService.saveRecord(
        currentUser.username, 
        selectedGameId!, 
        missionTitle, 
        xp, 
        selectedDifficulty
      );

      const updated = await scoreService.commitResult(currentUser, {
        gameId: selectedGameId!,
        score: xp,
        accuracy: 90, 
        timeSpent: 300, 
        bonusPoints: 50,
        streak: 1
      });
      // Track last played game
      updated.stats.lastPlayedGame = missionTitle;
      saveUser(updated);
      
      addLog(currentUser.username, 'GAME_FINISH', missionTitle, `Completed mission | XP: ${xp}`);
      logActivity({ username: currentUser.username, type: 'GAME_FINISH', details: `Mission finished: ${missionTitle} | XP: ${xp}` });
      setCurrentUser(updated);
    }
    soundService.playLevelUp();
    setView(currentUser?.role === 'admin' ? 'admin' : 'dashboard');
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className={`min-h-screen bg-[var(--cyber-bg)] flex flex-col`}>
      {view !== 'auth' && (
        <header className="p-6 border-b-8 bg-[var(--cyber-card)] border-[var(--cyber-border)] z-50 sticky top-0 shadow-lg">
          <div className="container mx-auto flex justify-between items-center">
            <div className="flex items-center gap-4 cursor-pointer" onClick={() => setView(isAdmin ? 'admin' : 'dashboard')}>
              <div className="bg-indigo-600 p-2 rounded-xl border-2 border-white rotate-3"><Shield className="w-8 h-8 text-white" /></div>
              <h2 className="text-3xl font-black italic uppercase tracking-tighter !text-[var(--text-secondary)]">CyberShield</h2>
            </div>
            <div className="flex items-center gap-4">
               {systemConfig?.leaderboardEnabled && !isAdmin && (
                 <button onClick={() => setView('leaderboard')} className="bg-slate-800 text-white p-3 rounded-2xl border-4 border-slate-700 shadow-xl"><Trophy className="text-yellow-400" /></button>
               )}
               {isAdmin && view !== 'admin' && (
                 <button onClick={() => setView('admin')} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-2xl border-b-4 border-indigo-800 font-black uppercase text-xs tracking-widest shadow-lg">
                    <ShieldAlert size={18} /> Admin Console
                 </button>
               )}
               <button onClick={() => { if(currentUser) { const u = {...currentUser, isMuted: !currentUser.isMuted}; setCurrentUser(u); saveUser(u); soundService.setMuted(!systemConfig?.globalSoundEnabled || u.isMuted); } }} className="w-14 h-14 bg-black/5 rounded-2xl flex items-center justify-center border-4 border-[var(--cyber-border)]">
                 {(currentUser?.isMuted || !systemConfig?.globalSoundEnabled) ? <VolumeX className="!text-[var(--text-primary)]" /> : <Volume2 className="!text-[var(--text-primary)]" />}
               </button>
            </div>
          </div>
        </header>
      )}

      <main className="flex-1 p-8">
        <div className="container mx-auto">
          <Suspense fallback={<LoadingFallback />}>
            {view === 'auth' && (
              <div className="min-h-[70vh] flex items-center justify-center">
                <div className="w-full max-w-md bg-[var(--cyber-card)] p-12 rounded-[4rem] border-8 border-[var(--cyber-border)] shadow-2xl space-y-10 animate-scaleIn">
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] mx-auto flex items-center justify-center shadow-2xl border-4 border-white rotate-6 animate-bounce"><Shield className="w-10 h-10 text-white" /></div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter !text-[var(--text-secondary)]">CyberShield</h1>
                  </div>
                  <form onSubmit={handleAuth} className="space-y-6">
                    <div className="relative">
                      <UserIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="text" placeholder="Enforcer Name" required className="w-full bg-black/5 border-4 border-[var(--cyber-border)] rounded-[2rem] py-4 pl-14 pr-8 font-bold" value={username} onChange={e => setUsername(e.target.value)} />
                    </div>
                    <div className="relative">
                      <Key className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="password" placeholder="Password" required className="w-full bg-black/5 border-4 border-[var(--cyber-border)] rounded-[2rem] py-4 pl-14 pr-8 font-bold" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    {error && <div className="text-rose-500 text-xs font-black uppercase text-center bg-rose-500/10 p-4 rounded-2xl">{error}</div>}
                    <button disabled={loading} className="w-full py-5 rounded-[2.5rem] text-xl font-black uppercase tracking-widest btn-cartoon">
                      {loading ? <Loader2 className="animate-spin" /> : (authMode === 'login' ? 'Authenticate' : 'Enroll')}
                    </button>
                  </form>
                  <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="w-full !text-[var(--text-muted)] text-xs font-black uppercase tracking-widest">
                    {authMode === 'login' ? "New Enforcer? Join Mission" : "Return to Post: Log In"}
                  </button>
                </div>
              </div>
            )}
            
            {view === 'dashboard' && currentUser && (
              <Dashboard 
                user={currentUser} missions={missions} topScorerName={topScorerName}
                onStartGame={handleStartGame}
                onThemeChange={(t) => { const u = {...currentUser, theme: t}; setCurrentUser(u); saveUser(u); localStorage.setItem('cyber_shield_session_v4', JSON.stringify(u)); }}
                onLogout={() => { doLogout(); setCurrentUser(null); setView('auth'); }}
                onAdminPanel={() => setView('admin')}
              />
            )}

            {view === 'difficulty-selection' && (
              <div className="max-w-4xl mx-auto space-y-12 animate-scaleIn py-10">
                <h2 className="text-5xl font-black text-center italic uppercase tracking-tighter !text-white">Level Select</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((lvl) => (
                    <button key={lvl} onClick={() => { setSelectedDifficulty(lvl); setView(selectedGameId as any); }} className={`p-10 rounded-[3rem] btn-cartoon font-black uppercase text-2xl ${lvl === selectedDifficulty ? 'ring-8 ring-indigo-500/30 scale-105' : ''}`}>
                      {lvl}
                    </button>
                  ))}
                </div>
                <button onClick={() => setView('dashboard')} className="block mx-auto text-white/60 font-black uppercase text-xs tracking-widest flex items-center gap-2">
                   <ArrowLeft size={16} /> Abort
                </button>
              </div>
            )}

            {view === 'admin' && isAdmin && <AdminPanel onExit={() => setView('auth')} />}
            {view === 'leaderboard' && currentUser && <Leaderboard currentUsername={currentUser.username} onBack={() => setView(isAdmin ? 'admin' : 'dashboard')} />}
            {view === 'game-1' && <HackerVsDefender onComplete={handleCompleteGame} onExit={() => setView('dashboard')} isMuted={currentUser?.isMuted || false} difficulty={selectedDifficulty} />}
            {view === 'game-2' && <DeepfakeDefender onComplete={handleCompleteGame} onExit={() => setView('dashboard')} difficulty={selectedDifficulty} />}
            {view === 'game-3' && <CyberQuiz difficulty={selectedDifficulty} onComplete={handleCompleteGame} onExit={() => setView('dashboard')} isMuted={currentUser?.isMuted || false} />}
            {view === 'game-4' && <PhishingMission onComplete={handleCompleteGame} onExit={() => setView('dashboard')} difficulty={selectedDifficulty} />}
          </Suspense>
        </div>
      </main>
    </div>
  );
};

export default App;
