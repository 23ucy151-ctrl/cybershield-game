
import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { 
  Users, LogOut, ShieldAlert, Trophy, History, LayoutDashboard,
  Search, Trash2, ArrowUpDown, User as UserIcon, Settings,
  Database, HelpCircle, Activity, Plus, Save, X, Edit, Power,
  ChevronRight, BarChart3, ShieldCheck, Mail, Target, AlertTriangle, 
  Upload, Image as ImageIcon, CheckCircle, XCircle, FileImage, 
  Filter, Tag, Eye, EyeOff, Volume2, VolumeX, Lightbulb, Loader2,
  Clock, Server, Shield, Fingerprint, Calendar, ListOrdered, Sparkles, Zap, HardDrive, Binary, RefreshCw
} from 'lucide-react';
import { 
  User, AdminLog, AnalyticsData, Question, DatasetItem, 
  SystemConfig, Difficulty, ContentType, DeepfakeAsset, UserActivity
} from '../types';
import Badge from '../components/Badge';
import { 
  getUsers, resetAllScores, getLogs, getCurrentUser, 
  getQuestions, saveQuestion, deleteQuestion, toggleQuestionStatus,
  getSystemConfig, updateSystemConfig, logout,
  getDeepfakeAssets, saveDeepfakeAsset, deleteDeepfakeAsset,
  toggleDeepfakeAssetStatus, resetPlayerScore, getActivityLogs,
  generateSafeAdminLogs, loadAdminLogsSafe, clearLogs
} from '../services/authService';
import { getAggregatedAnalytics } from '../services/analyticsService';
import Scoreboard from './Scoreboard';
import EnforcerRegistry from '../components/EnforcerRegistry';
import GameControlCenter from '../components/GameControlCenter';

// Lazy load the chart-heavy Analytics component
const Analytics = lazy(() => import('./Analytics'));

interface AdminPanelProps {
  onExit: () => void;
}

type AdminTab = 'dashboard' | 'players' | 'records' | 'deepfake' | 'control' | 'analytics' | 'logs' | 'leaderboard';

const AdminPanel: React.FC<AdminPanelProps> = ({ onExit }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [deepfakeAssets, setDeepfakeAssets] = useState<DeepfakeAsset[]>([]);
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [activityLogs, setActivityLogs] = useState<UserActivity[]>([]);
  
  // Search & Filter
  const [activitySearch, setActivitySearch] = useState('');
  const [logSearch, setLogSearch] = useState('');

  const currentUser = getCurrentUser();
  const lastActivityRef = useRef<number>(Date.now());

  const refreshAllData = () => {
    console.debug("[ADMIN] Syncing Tactical Registry & Leaderboard...");
    const users = getUsers();
    setAllUsers(users);
    loadAdminLogsSafe().then(setLogs);
    setDeepfakeAssets(getDeepfakeAssets());
    setConfig(getSystemConfig());
    setAnalytics(getAggregatedAnalytics());
    setActivityLogs(getActivityLogs());
  };

  useEffect(() => {
    refreshAllData();
    const timer = setInterval(() => {
      if (Date.now() - lastActivityRef.current > 15 * 60 * 1000) {
        logout();
        onExit();
      }
    }, 30000);
    const activityTracker = () => { lastActivityRef.current = Date.now(); };
    window.addEventListener('mousemove', activityTracker);
    window.addEventListener('keydown', activityTracker);
    return () => {
      clearInterval(timer);
      window.removeEventListener('mousemove', activityTracker);
      window.removeEventListener('keydown', activityTracker);
    };
  }, []);

  // Poll for data sync every 5 seconds when panel is open for instant synchronization
  useEffect(() => {
    const syncInterval = setInterval(() => {
      refreshAllData();
    }, 5000);
    return () => clearInterval(syncInterval);
  }, []);

  const handleLogout = () => { logout(); onExit(); };

  const filteredRecords = useMemo(() => {
    return activityLogs.filter(log => 
      log.username.toLowerCase().includes(activitySearch.toLowerCase()) ||
      log.type.toLowerCase().includes(activitySearch.toLowerCase())
    );
  }, [activityLogs, activitySearch]);

  const filteredLogs = useMemo(() => {
    if (!logs) return [];
    return logs.filter(log => 
      log.adminUsername.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.action.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.targetUser.toLowerCase().includes(logSearch.toLowerCase())
    );
  }, [logs, logSearch]);

  const handleClearLogs = () => {
    if (confirm("Permanently purge all administrative archives?")) {
      clearLogs(currentUser?.username || 'admin');
      refreshAllData();
    }
  };

  const SidebarItem = ({ id, icon, label }: { id: AdminTab, icon: React.ReactNode, label: string }) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-4 px-8 py-5 transition-all font-black uppercase text-xs tracking-widest ${
        activeTab === id ? 'bg-indigo-600 text-white shadow-xl translate-x-2' : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'
      }`}
    >
      {icon} {label}
    </button>
  );

  return (
    <div className="flex min-h-[90vh] bg-slate-950 rounded-[4rem] overflow-hidden border-8 border-slate-900 shadow-2xl animate-scaleIn theme-terminal">
      <aside className="w-80 bg-slate-900/50 border-r-4 border-slate-900 flex flex-col">
        <div className="p-10 border-b-4 border-slate-900 flex items-center gap-4">
           <div className="p-3 bg-indigo-600 rounded-xl"><ShieldAlert className="text-white" /></div>
           <h1 className="text-xl font-black italic uppercase tracking-tighter text-white">Console v1</h1>
        </div>
        <nav className="flex-1 py-8">
          <SidebarItem id="dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" />
          <SidebarItem id="players" icon={<Users size={18} />} label="Enforcers" />
          <SidebarItem id="leaderboard" icon={<ListOrdered size={18} />} label="Leaderboard Archives" />
          <SidebarItem id="records" icon={<Clock size={18} />} label="User Records" />
          <SidebarItem id="deepfake" icon={<ImageIcon size={18} />} label="Forensic Assets" />
          <SidebarItem id="control" icon={<Settings size={18} />} label="Game Control" />
          <SidebarItem id="analytics" icon={<BarChart3 size={18} />} label="Analytics" />
          <SidebarItem id="logs" icon={<History size={18} />} label="Admin Logs" />
        </nav>
        <div className="p-8 border-t-4 border-slate-900">
           <button onClick={handleLogout} className="w-full bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white px-6 py-4 rounded-2xl transition-all font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3">
              <LogOut size={14} /> Terminate Session
           </button>
        </div>
      </aside>

      <main className="flex-1 p-16 overflow-y-auto max-h-[90vh]">
        {activeTab === 'dashboard' && (
          <div className="space-y-12">
            <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">System Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { label: 'Total Enforcers', val: allUsers.length, icon: <Users className="text-indigo-400" /> },
                { label: 'Total Sessions', val: analytics?.totalSessions || 0, icon: <Activity className="text-emerald-400" /> },
                { label: 'Avg Accuracy', val: `${analytics?.avgAccuracy || 0}%`, icon: <Target className="text-amber-400" /> },
                { label: 'Avg Enforcer XP', val: analytics?.avgScore || 0, icon: <Trophy className="text-yellow-400" /> }
              ].map((stat, i) => (
                <div key={i} className="bg-slate-900 p-8 rounded-[2.5rem] border border-white/5 space-y-4 shadow-xl">
                  {stat.icon}
                  <p className="text-4xl font-black text-white">{stat.val}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'players' && currentUser && (
          <EnforcerRegistry adminUsername={currentUser.username} />
        )}

        {activeTab === 'leaderboard' && <Scoreboard />}

        {activeTab === 'records' && (
          <div className="space-y-8 animate-fadeIn">
             <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Lifecycle Intel</h2>
                  <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest mt-2">Comprehensive User Surveillance</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative w-64">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                      type="text" 
                      placeholder="Filter Enforcer..."
                      className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white text-xs font-black"
                      value={activitySearch}
                      onChange={e => setActivitySearch(e.target.value)}
                    />
                  </div>
                </div>
             </div>

             <div className="bg-slate-900 rounded-[3rem] border-4 border-slate-900 overflow-hidden shadow-2xl">
                <div className="max-h-[60vh] overflow-y-auto">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-black text-[10px] font-black uppercase tracking-widest text-slate-500 z-10">
                      <tr>
                        <th className="p-6 text-left">Timestamp</th>
                        <th className="p-6 text-left">Enforcer</th>
                        <th className="p-6 text-left">Event</th>
                        <th className="p-6 text-left">Access Node (IP)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono text-[11px]">
                      {filteredRecords.map((log) => (
                        <tr key={log.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-6 text-slate-400 whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="p-6 text-white font-black italic">
                            {log.username}
                          </td>
                          <td className="p-6">
                            <span className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-[9px] font-black">
                              {log.type}
                            </span>
                          </td>
                          <td className="p-6 text-slate-500">
                            {log.ip || 'INTERNAL_SYS'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="space-y-8 animate-fadeIn">
             <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white flex items-center gap-4">
                    <History className="text-indigo-500" /> Admin Logs
                  </h2>
                  <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest mt-2">Security Audit Trails</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative w-64">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search Logs..."
                      className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white text-xs font-black"
                      value={logSearch}
                      onChange={e => setLogSearch(e.target.value)}
                    />
                  </div>
                  <button onClick={handleClearLogs} className="bg-rose-600/20 text-rose-500 p-3 rounded-xl border border-rose-500/30 hover:bg-rose-600 hover:text-white transition-all">
                    <Trash2 size={18} />
                  </button>
                  <button onClick={refreshAllData} className="bg-indigo-600 text-white p-3 rounded-xl shadow-lg">
                    <RefreshCw size={18} />
                  </button>
                </div>
             </div>

             <div className="bg-slate-900 rounded-[3rem] border-4 border-slate-900 overflow-hidden shadow-2xl">
                <div className="max-h-[60vh] overflow-y-auto">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-black text-[10px] font-black uppercase tracking-widest text-slate-500 z-10">
                      <tr>
                        <th className="p-6 text-left">Timestamp</th>
                        <th className="p-6 text-left">Actor</th>
                        <th className="p-6 text-left">Action</th>
                        <th className="p-6 text-left">Target</th>
                        <th className="p-6 text-left">Payload / Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono text-[11px]">
                      {filteredLogs.length > 0 ? filteredLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-6 text-slate-500 whitespace-nowrap text-[10px]">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="p-6 text-indigo-400 font-black italic">
                            {log.adminUsername}
                          </td>
                          <td className="p-6">
                            <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[9px] font-black text-white">
                              {log.action}
                            </span>
                          </td>
                          <td className="p-6 text-slate-400 font-bold">
                            {log.targetUser}
                          </td>
                          <td className="p-6 text-slate-500 italic max-w-xs truncate">
                            {log.details || 'N/A'}
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={5} className="p-20 text-center text-slate-500 font-black uppercase tracking-widest italic animate-pulse">
                            No administrative logs recorded in current session buffer.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'deepfake' && (
          <div className="space-y-12 animate-fadeIn">
            <div className="flex justify-between items-center">
               <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white flex items-center gap-4">
                 <Binary className="text-indigo-500" /> Automated Neural Hub
               </h2>
               <div className="flex gap-4">
                 <Badge text="AUTO IMAGE SUPPLY" type="success" />
               </div>
            </div>

            <div className="bg-indigo-900/20 border-2 border-indigo-500/30 p-10 rounded-[3rem] space-y-6">
               <h3 className="text-xl font-black text-white uppercase italic tracking-widest flex items-center gap-3">
                 <HardDrive size={20}/> Forensic Asset Protocol
               </h3>
               <p className="text-slate-400 text-xs font-bold leading-relaxed">
                 The Deepfake Defender mission now operates on a fully automated supply chain. 
                 Real and AI-generated assets are synchronized from verified secure repositories.
                 Manual uploads are disabled to maintain forensic integrity.
               </p>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-black/40 p-6 rounded-[2rem] border border-white/5 space-y-4">
                     <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase text-slate-500">Neural Sync Status</span>
                        <span className="text-emerald-500 text-[10px] font-black uppercase">Online</span>
                     </div>
                     <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 w-[92%] animate-pulse"></div>
                     </div>
                  </div>
                  <div className="bg-black/40 p-6 rounded-[2rem] border border-white/5 space-y-4">
                     <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase text-slate-500">Tier 1 Buffer</span>
                        <span className="text-amber-500 text-[10px] font-black uppercase">Hot Standby</span>
                     </div>
                     <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 w-[100%]"></div>
                     </div>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <div className="bg-indigo-900/20 border-2 border-indigo-500/30 p-8 rounded-[2.5rem] space-y-4">
                  <div className="flex justify-between items-center">
                     <h4 className="font-black text-white uppercase text-[10px] tracking-widest flex items-center gap-2"><Zap className="text-amber-400" size={14}/> Ultra Fast Mode</h4>
                     <button 
                       onClick={() => { const n = {...config!, ultraFastMode: !config!.ultraFastMode}; setConfig(n); updateSystemConfig(currentUser?.username || 'admin', n); }}
                       className={`w-10 h-6 rounded-full relative transition-all ${config?.ultraFastMode ? 'bg-amber-500' : 'bg-slate-700'}`}
                     ><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${config?.ultraFastMode ? 'right-1' : 'left-1'}`}></div></button>
                  </div>
               </div>
               <div className="bg-indigo-900/20 border-2 border-indigo-500/30 p-8 rounded-[2.5rem] space-y-4">
                  <div className="flex flex-col gap-2">
                     <h4 className="font-black text-white uppercase text-[10px] tracking-widest flex items-center gap-2"><Server className="text-indigo-400" size={14}/> Preload Buffer</h4>
                     <input 
                       type="range" min="1" max="4" step="1"
                       className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                       value={config?.preloadBufferSize || 2}
                       onChange={(e) => { const n = {...config!, preloadBufferSize: parseInt(e.target.value)}; setConfig(n); updateSystemConfig(currentUser?.username || 'admin', n); }}
                     />
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'control' && currentUser && (
          <GameControlCenter adminUsername={currentUser.username} />
        )}

        {activeTab === 'analytics' && (
          <Suspense fallback={<div className="flex flex-col items-center justify-center min-h-[400px] animate-pulse">
            <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
            <p className="text-indigo-300 font-black uppercase text-xs tracking-widest">Accessing Intelligence Module...</p>
          </div>}>
            <Analytics />
          </Suspense>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;
