
import React, { useState } from 'react';
import { Mission, User, ThemeType } from '../types';
import Badge from '../components/Badge';
import { Shield, Brain, Eye, Trophy, Play, Swords, Settings, Palette, LogOut, User as UserIcon, ChevronRight, LayoutDashboard, Terminal as TerminalIcon, Sparkles, Monitor, Zap, Stars } from 'lucide-react';

interface DashboardProps {
  user: User;
  missions: Mission[];
  topScorerName: string;
  onStartGame: (gameId: string) => void;
  onThemeChange: (theme: ThemeType) => void;
  onLogout: () => void;
  onAdminPanel: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, missions, topScorerName, onStartGame, onThemeChange, onLogout, onAdminPanel }) => {
  const [showThemeSwitcher, setShowThemeSwitcher] = useState(false);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'swords': return <Swords className="w-10 h-10" />;
      case 'eye': return <Eye className="w-10 h-10" />;
      case 'brain': return <Brain className="w-10 h-10" />;
      default: return <Shield className="w-10 h-10" />;
    }
  };

  const getMissionColor = (id: string) => {
    switch (id) {
      case 'game-1': return 'from-rose-500 to-pink-700';
      case 'game-2': return 'from-indigo-600 to-indigo-900';
      case 'game-3': return 'from-emerald-500 to-teal-800';
      default: return 'from-blue-500 to-indigo-800';
    }
  };

  const themes: { id: ThemeType; name: string; icon: React.ReactNode; color: string }[] = [
    { id: 'retro', name: 'Retro Enforcer', icon: <Monitor />, color: 'bg-indigo-600' },
    { id: 'neon', name: 'Neon Flash', icon: <Zap />, color: 'bg-pink-500' },
    { id: 'galaxy', name: 'Star Voyager', icon: <Stars />, color: 'bg-purple-700' },
    { id: 'terminal', name: 'Code Zero', icon: <TerminalIcon />, color: 'bg-emerald-600' },
  ];

  const isAdmin = user.role === 'admin';

  return (
    <div className="space-y-12 animate-fadeIn max-w-7xl mx-auto px-4 lg:px-0">
      <div className="cartoon-card p-8 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
           <Shield className="w-48 h-48 -rotate-12" />
        </div>
        
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl rotate-3 border-4 border-white">
             <UserIcon className="w-10 h-10" />
          </div>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic tracking-tighter uppercase !text-[var(--text-secondary)]">
              {isAdmin ? 'ROOT ADMIN' : 'ENFORCER'} {user.username} 
              {isAdmin && <span className="ml-3"><Badge text="SYSTEM OWNER" type="error" /></span>}
            </h1>
            <p className="font-black text-xs uppercase tracking-widest flex items-center gap-2 !text-[var(--text-muted)]">
              <Sparkles className="w-4 h-4" /> Clearance Level: {Math.floor(user.score / 2000) + 1}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          <div className="bg-black/10 backdrop-blur px-6 py-3 rounded-2xl border-2 border-[var(--cyber-border)] flex items-center gap-3">
             <Trophy className="w-6 h-6 text-yellow-500" />
             <span className="font-black text-2xl !text-[var(--text-primary)]">{user.score} <span className="text-xs opacity-60">XP</span></span>
          </div>
          <button 
            onClick={() => setShowThemeSwitcher(!showThemeSwitcher)}
            className="p-4 rounded-2xl shadow-lg btn-cartoon"
          >
            <Palette className="w-6 h-6" />
          </button>
          <button 
            onClick={onLogout} 
            className="p-4 rounded-2xl btn-cartoon !bg-slate-200 !text-slate-800 !border-slate-300 !shadow-slate-400"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </div>

      {showThemeSwitcher && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-scaleIn">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                onThemeChange(t.id);
                setShowThemeSwitcher(false);
              }}
              className={`p-6 rounded-3xl border-4 flex flex-col items-center gap-4 transition-all ${
                user.theme === t.id 
                  ? 'bg-indigo-600 border-white scale-105 shadow-2xl ring-4 ring-indigo-500/20' 
                  : 'theme-box shadow-lg'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${user.theme === t.id ? 'bg-white text-indigo-600' : `${t.color} text-white`}`}>
                {t.icon}
              </div>
              <span className={`font-black uppercase text-xs tracking-widest ${user.theme === t.id ? 'text-white' : '!text-[var(--text-primary)]'}`}>{t.name}</span>
            </button>
          ))}
        </div>
      )}

      <div className="space-y-12">
        <div className="flex items-center gap-6">
           <div className="h-4 w-12 bg-[var(--text-accent)] rounded-full" />
           <h2 className="text-3xl font-black uppercase italic tracking-tighter !text-[var(--text-secondary)]">Active Missions</h2>
           <div className="h-4 flex-1 bg-black/10 rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {missions.map((mission) => (
            <div 
              key={mission.id}
              onClick={() => onStartGame(mission.id)}
              className={`group relative p-10 rounded-[3rem] bg-gradient-to-br ${getMissionColor(mission.id)} border-4 border-white/50 transition-all duration-300 flex flex-col h-[480px] cursor-pointer shadow-2xl hover:scale-[1.03] active:scale-95`}
            >
              <div className="absolute top-6 right-8">
                 <Badge text={mission.difficulty} type={mission.difficulty === 'Easy' ? 'success' : 'warning'} />
              </div>
              
              <div className="mb-6 p-6 rounded-3xl bg-white/20 border-2 border-white/30 self-start group-hover:scale-110 transition-all text-white">
                {getIcon(mission.icon)}
              </div>
              
              <h3 className="text-3xl font-black mb-4 italic tracking-tighter uppercase text-white drop-shadow-md" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.6)' }}>{mission.title}</h3>
              <p className="text-white font-bold leading-tight mb-8 text-lg drop-shadow-sm" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                {mission.description}
              </p>

              <div className="mt-auto flex items-center justify-between">
                 <div className="bg-black/30 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20 text-white">
                    Reward: {mission.points} XP
                 </div>
                 <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-indigo-900 shadow-xl group-hover:translate-x-2 transition-transform">
                    <ChevronRight className="w-8 h-8" />
                 </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
