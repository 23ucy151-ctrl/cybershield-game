
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, Shield, Trash2, User as UserIcon, RefreshCw, AlertCircle, Loader2, Trophy } from 'lucide-react';
import { User } from '../types';
import { resetPlayerScore, getUsers } from '../services/authService';

interface EnforcerRegistryProps {
  adminUsername: string;
}

const SkeletonRow = () => (
  <tr className="animate-pulse">
    <td className="p-8"><div className="h-10 w-40 bg-slate-800 rounded-lg"></div></td>
    <td className="p-8"><div className="h-6 w-24 bg-slate-800 rounded-lg mx-auto"></div></td>
    <td className="p-8"><div className="h-10 w-16 bg-slate-800 rounded-lg ml-auto"></div></td>
    <td className="p-8"><div className="h-8 w-8 bg-slate-800 rounded-lg ml-auto"></div></td>
  </tr>
);

const EnforcerRegistry: React.FC<EnforcerRegistryProps> = ({ adminUsername }) => {
  const [enforcers, setEnforcers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'high' | 'low'>('high');

  const bootstrap = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      // Direct pull from authService for absolute synchronization with storage
      const data = getUsers();
      setEnforcers(data);
      console.debug("[ENFORCER] Registry State Synchronized from Source.");
    } catch (e) {
      console.error("[ENFORCER] Registry Sync Failure:", e);
      setError("CRITICAL_UPLINK_FAILURE: Tactical database unreachable.");
    } finally {
      if (!isSilent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();

    // Background Data Watcher for real-time enforcer updates (syncs gameplay from other sessions)
    const watcher = setInterval(() => {
      bootstrap(true);
    }, 5000);

    return () => clearInterval(watcher);
  }, [bootstrap]);

  const filteredEnforcers = useMemo(() => {
    return enforcers
      .filter(u => u.username.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => sortOrder === 'high' ? b.score - a.score : a.score - b.score);
  }, [enforcers, search, sortOrder]);

  const handleReset = (username: string) => {
    if (confirm(`Emergency Score Reset for ${username}? This action is permanent.`)) {
      resetPlayerScore(adminUsername, username);
      bootstrap();
    }
  };

  if (error) {
    return (
      <div className="bg-rose-950/20 border-4 border-rose-500/50 p-20 rounded-[3rem] text-center space-y-6">
        <AlertCircle size={64} className="text-rose-500 mx-auto" />
        <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Secure Link Severed</h2>
        <p className="text-rose-400 font-mono text-sm uppercase">{error}</p>
        <button onClick={() => bootstrap()} className="bg-rose-50 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs">Manual Reconnect</button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Enforcer Registry</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">Verified Tactical Operatives</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search operative..."
              className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl py-3 pl-12 pr-4 text-xs font-black text-white"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select 
            className="bg-slate-900 border-2 border-slate-800 rounded-xl px-4 py-3 text-white text-xs font-black uppercase"
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value as any)}
          >
            <option value="high">Top Performers</option>
            <option value="low">Underperformers</option>
          </select>
          <button onClick={() => bootstrap()} className="p-3 bg-indigo-600 rounded-xl hover:rotate-180 transition-transform duration-500 shadow-lg">
            <RefreshCw size={20} className="text-white" />
          </button>
        </div>
      </div>
      
      <div className="bg-slate-900 rounded-[3rem] border-4 border-slate-900 overflow-hidden shadow-2xl">
        <table className="w-full">
          <thead className="bg-black/40 text-[10px] font-black uppercase tracking-widest text-slate-500">
            <tr>
              <th className="p-8 text-left">Enforcer / Operative</th>
              <th className="p-8 text-center">Protocol Status</th>
              <th className="p-8 text-right">XP Archives</th>
              <th className="p-8 text-right">Admin Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              [...Array(5)].map((_, i) => <SkeletonRow key={i} />)
            ) : (
              filteredEnforcers.map(u => (
                <tr key={u.username} className="hover:bg-white/5 transition-colors group">
                  <td className="p-8 flex items-center gap-4">
                    <div className="p-3 bg-slate-800 rounded-xl group-hover:bg-indigo-600 transition-colors shadow-inner">
                      <UserIcon size={20} className="text-indigo-400 group-hover:text-white" />
                    </div>
                    <div>
                      <span className="font-black text-white uppercase italic text-lg leading-none">{u.username}</span>
                      <p className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">Role: {u.role}</p>
                    </div>
                  </td>
                  <td className="p-8 text-center">
                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${u.status === 'active' ? 'text-emerald-500 border border-emerald-500/20' : 'text-rose-500 border border-rose-500/20'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="p-8 text-right">
                    <div className="inline-flex items-center gap-3">
                      <Trophy size={16} className="text-yellow-500 opacity-50" />
                      <span className="font-black text-indigo-400 text-2xl tracking-tighter">{u.score.toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="p-8 text-right">
                    <button 
                      title="Reset XP Progress"
                      onClick={() => handleReset(u.username)}
                      className="text-slate-600 hover:text-rose-500 p-2 rounded-lg transition-all hover:bg-rose-500/10"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
            {!loading && filteredEnforcers.length === 0 && (
              <tr>
                <td colSpan={4} className="p-20 text-center text-slate-500 font-black uppercase tracking-widest italic animate-pulse">
                  No enforcer records match current search parameters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EnforcerRegistry;
