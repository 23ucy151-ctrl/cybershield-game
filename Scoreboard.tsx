
import React, { useState, useMemo } from 'react';
import { scoreboardService } from '../services/scoreboardService';
import { Trophy, Filter, ArrowUpDown, Search, Calendar, Shield, Activity } from 'lucide-react';
import Badge from '../components/Badge';

const Scoreboard: React.FC = () => {
  const [filterGame, setFilterGame] = useState<string>('ALL');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const records = useMemo(() => scoreboardService.getRecords(), []);

  const gameTitles = useMemo(() => {
    const titles = new Set(records.map(r => r.gameTitle));
    return Array.from(titles);
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const matchGame = filterGame === 'ALL' || r.gameTitle === filterGame;
      const matchDiff = filterDifficulty === 'ALL' || r.difficulty === filterDifficulty;
      const matchSearch = r.username.toLowerCase().includes(search.toLowerCase());
      return matchGame && matchDiff && matchSearch;
    });
  }, [records, filterGame, filterDifficulty, search]);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Mission Hall of Fame</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">Verified Tactical Performance Logs</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            <input 
              type="text" 
              placeholder="Search Operative..."
              className="bg-slate-900 border-2 border-slate-800 rounded-xl py-2 pl-10 pr-4 text-[10px] font-black text-white uppercase"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          
          <select 
            className="bg-slate-900 border-2 border-slate-800 rounded-xl px-4 py-2 text-[10px] font-black text-white uppercase"
            value={filterGame}
            onChange={e => setFilterGame(e.target.value)}
          >
            <option value="ALL">All Missions</option>
            {gameTitles.map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <select 
            className="bg-slate-900 border-2 border-slate-800 rounded-xl px-4 py-2 text-[10px] font-black text-white uppercase"
            value={filterDifficulty}
            onChange={e => setFilterDifficulty(e.target.value)}
          >
            <option value="ALL">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[3rem] border-4 border-slate-900 overflow-hidden shadow-2xl">
        <div className="max-h-[65vh] overflow-y-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-black text-[10px] font-black uppercase tracking-widest text-slate-500 z-10">
              <tr>
                <th className="p-6 text-left">Timestamp</th>
                <th className="p-6 text-left">Operative</th>
                <th className="p-6 text-left">Mission</th>
                <th className="p-6 text-center">Threat Level</th>
                <th className="p-6 text-right">XP Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono text-[11px]">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-indigo-600/5 transition-colors group">
                  <td className="p-6 text-slate-500 flex items-center gap-2">
                    <Calendar size={12} className="opacity-50" />
                    {new Date(record.timestamp).toLocaleString()}
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-indigo-400">
                        <Shield size={14} />
                      </div>
                      <span className="text-white font-black italic uppercase tracking-tighter">{record.username}</span>
                    </div>
                  </td>
                  <td className="p-6 text-indigo-300 font-bold uppercase tracking-widest">
                    {record.gameTitle}
                  </td>
                  <td className="p-6 text-center">
                    <Badge 
                      text={record.difficulty} 
                      type={record.difficulty === 'Easy' ? 'success' : record.difficulty === 'Medium' ? 'warning' : 'error'} 
                    />
                  </td>
                  <td className="p-6 text-right">
                    <div className="inline-flex items-center gap-2 bg-black/40 px-4 py-1.5 rounded-full border border-white/5">
                      <Activity size={12} className="text-emerald-400" />
                      <span className="text-emerald-400 font-black text-sm tracking-tighter">{record.score}</span>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-20 text-center text-slate-500 italic font-black uppercase tracking-widest">
                    No matching mission logs detected in archives.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Scoreboard;
