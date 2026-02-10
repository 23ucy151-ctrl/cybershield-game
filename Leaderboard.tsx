
import React from 'react';
import { Trophy, ArrowLeft, User as UserIcon, Medal, Star, Target } from 'lucide-react';
import { scoreService } from '../services/scoreService';
import Badge from '../components/Badge';

interface LeaderboardProps {
  currentUsername: string;
  onBack: () => void;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ currentUsername, onBack }) => {
  const rankings = scoreService.getRankings();

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Medal className="text-yellow-400 w-8 h-8 drop-shadow-lg" />;
      case 2: return <Medal className="text-slate-300 w-8 h-8 drop-shadow-lg" />;
      case 3: return <Medal className="text-amber-600 w-8 h-8 drop-shadow-lg" />;
      default: return <span className="text-xl font-black text-slate-500 w-8 text-center">#{rank}</span>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fadeIn py-10">
      <div className="flex items-center justify-between bg-[var(--cyber-card)] p-8 rounded-[3rem] border-8 border-[var(--cyber-border)] shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="p-5 bg-yellow-400 rounded-3xl shadow-xl border-4 border-white rotate-3">
            <Trophy className="text-indigo-900 w-10 h-10" />
          </div>
          <div>
            <h1 className="text-4xl font-black uppercase italic tracking-tighter !text-[var(--text-secondary)]">Hall of Enforcers</h1>
            <p className="text-[var(--text-muted)] font-black text-xs uppercase tracking-widest">Global Ranking Archives</p>
          </div>
        </div>
        <button 
          onClick={onBack}
          className="bg-slate-800 text-white px-8 py-4 rounded-2xl border-b-4 border-black font-black uppercase text-xs tracking-widest hover:bg-slate-700 transition-all flex items-center gap-2"
        >
          <ArrowLeft size={18} /> Return to Post
        </button>
      </div>

      <div className="bg-[var(--cyber-card)] border-8 border-[var(--cyber-border)] rounded-[4rem] overflow-hidden shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-indigo-500 to-rose-500"></div>
        
        <div className="p-4 bg-black/5 border-b-4 border-[var(--cyber-border)]">
           <div className="grid grid-cols-12 text-[10px] font-black uppercase tracking-widest text-slate-500 px-8">
              <div className="col-span-1">Rank</div>
              <div className="col-span-5">Operative</div>
              <div className="col-span-3 text-center">Accuracy</div>
              <div className="col-span-3 text-right">Total XP</div>
           </div>
        </div>

        <div className="divide-y-4 divide-black/5 max-h-[600px] overflow-y-auto">
          {rankings.map((entry) => (
            <div 
              key={entry.username}
              className={`grid grid-cols-12 items-center p-8 transition-all ${
                entry.username === currentUsername ? 'bg-indigo-600/10 border-l-8 border-indigo-600' : 'hover:bg-black/[0.02]'
              }`}
            >
              <div className="col-span-1 flex justify-center">
                {getRankIcon(entry.rank)}
              </div>
              
              <div className="col-span-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-4 shadow-lg ${
                  entry.username === currentUsername ? 'bg-indigo-600 text-white border-white' : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  <UserIcon size={20} />
                </div>
                <div>
                  <p className={`font-black uppercase italic tracking-tighter text-xl ${
                    entry.username === currentUsername ? 'text-indigo-600' : 'text-[var(--text-primary)]'
                  }`}>
                    {entry.username}
                    {entry.username === currentUsername && <span className="ml-2 text-[8px] align-middle"><Badge text="YOU" type="success" /></span>}
                  </p>
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Active Operative</p>
                </div>
              </div>

              <div className="col-span-3 flex flex-col items-center">
                 <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-emerald-500" />
                    <span className="font-black text-lg">{entry.accuracy}%</span>
                 </div>
              </div>

              <div className="col-span-3 text-right">
                <div className="inline-flex items-center gap-3 bg-black/5 px-6 py-2 rounded-2xl border-2 border-[var(--cyber-border)]">
                   <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                   <span className="text-2xl font-black tracking-tighter text-[var(--text-primary)]">{entry.score}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="text-center p-6 bg-indigo-950/5 rounded-[2rem] border-4 border-dashed border-indigo-500/20">
         <p className="font-bold italic text-[var(--text-muted)] text-sm">"The strength of the shield is the collective vigilance of its enforcers."</p>
      </div>
    </div>
  );
};

export default Leaderboard;
