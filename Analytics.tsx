
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { AnalyticsData } from '../types';
import { 
  generateSafeAnalytics, 
  loadAnalyticsSafe, 
  tryGeminiAnalytics 
} from '../services/analyticsService';
import { Activity, Target, Trophy, Users, AlertTriangle, TrendingUp, Clock, Zap, ImageIcon } from 'lucide-react';

const Analytics: React.FC = () => {
  // STEP 3 - Analytics Component Must Never Wait
  // Initialize with Safe Generator data immediately
  const [analytics, setAnalytics] = useState<AnalyticsData>(generateSafeAnalytics());

  // STEP 2 & 4 - Initialize Data Fetching
  useEffect(() => {
    // Immediate safe load
    loadAnalyticsSafe().then(data => {
      setAnalytics(data);
      // STEP 4 - Optional Gemini Enhancement (Non Blocking)
      tryGeminiAnalytics(data).then(geminiData => {
        if (geminiData) setAnalytics(geminiData);
      });
    });
  }, []);

  // STEP 5 - Auto Background Refresh (30s interval)
  useEffect(() => {
    const interval = setInterval(async () => {
      const data = await loadAnalyticsSafe();
      setAnalytics(data);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // STEP 6 - CRITICAL UI RULES: No conditional returns of null
  const displayData = analytics;

  return (
    <div className="space-y-12 animate-fadeIn pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white flex items-center gap-4">
          <TrendingUp className="text-indigo-500" /> Behavioral Intelligence
        </h2>
        <div className="px-4 py-2 bg-indigo-600/20 border border-indigo-500/30 rounded-xl flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">
            LAST SYNC: {displayData.lastUpdated ? new Date(displayData.lastUpdated).toLocaleTimeString() : 'INITIALIZING...'}
          </span>
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { label: 'Total Enforcers', val: displayData.totalUsers, icon: <Users className="text-indigo-400" /> },
          { label: 'Total Sessions', val: displayData.totalSessions, icon: <Activity className="text-emerald-400" /> },
          { label: 'Avg Accuracy', val: `${displayData.avgAccuracy}%`, icon: <Target className="text-amber-400" /> },
          { label: 'Avg Enforcer XP', val: displayData.avgScore, icon: <Trophy className="text-yellow-400" /> }
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 p-8 rounded-[2.5rem] border border-white/5 space-y-4 shadow-xl hover:translate-y-[-4px] transition-transform">
            {stat.icon}
            <p className="text-4xl font-black text-white">{stat.val}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Performance & AI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Neural Faces Generated', val: displayData.deepfakeImagesGenerated, icon: <ImageIcon className="text-pink-400" /> },
          { label: 'Active Sessions', val: displayData.activeSessions, icon: <Zap className="text-indigo-400" /> },
          { label: 'AI Latency (ms)', val: displayData.aiResponseTime, icon: <Clock className="text-emerald-400" /> },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900/60 p-6 rounded-[2rem] border border-white/5 flex items-center justify-between shadow-lg">
            <div className="space-y-1">
              <p className="text-2xl font-black text-white">{stat.val}</p>
              <p className="text-[8px] font-black uppercase tracking-widest text-slate-500">{stat.label}</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl">{stat.icon}</div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Game Popularity Chart */}
        <div className="bg-slate-900 p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
          <h3 className="text-xl font-black text-indigo-400 uppercase tracking-widest flex items-center gap-3">
            <TrendingUp size={20}/> Mission Engagement
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displayData.gamePopularity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', border: 'none' }}
                  itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Bar dataKey="plays" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Accuracy Trend Chart */}
        <div className="bg-slate-900 p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
          <h3 className="text-xl font-black text-emerald-400 uppercase tracking-widest flex items-center gap-3">
            <Activity size={20}/> Accuracy Progression
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayData.accuracyTrend}>
                <defs>
                  <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', border: 'none' }}
                />
                <Area type="monotone" dataKey="accuracy" stroke="#10b981" fillOpacity={1} fill="url(#colorAcc)" strokeWidth={4} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Topic Vulnerabilities */}
        <div className="bg-slate-900 p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-rose-500 uppercase tracking-widest flex items-center gap-3">
              <AlertTriangle size={20}/> Top Vulnerabilities
            </h3>
          </div>
          <div className="space-y-6">
            {displayData.topicWeaknesses.map((topic) => (
              <div key={topic.topic} className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <span>{topic.topic}</span>
                  <span className="text-rose-400">{topic.errorRate}% Failure</span>
                </div>
                <div className="h-3 bg-black/40 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full bg-rose-500 transition-all duration-1000" 
                    style={{ width: `${topic.errorRate}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most Failed Question Card */}
        <div className="bg-indigo-900/40 p-10 rounded-[3rem] border-4 border-indigo-500/20 shadow-2xl flex flex-col justify-center">
          <div className="flex items-center gap-4 mb-6">
            <AlertTriangle className="text-rose-500" />
            <h3 className="text-xl font-black text-white uppercase italic tracking-widest">Critical Awareness Gap</h3>
          </div>
          <p className="text-slate-400 font-bold mb-4 uppercase text-xs">Scenario with highest failure rate:</p>
          <p className="text-2xl font-black text-white italic tracking-tighter uppercase leading-tight">
            "{displayData.mostFailedQuestion || 'No critical gaps identified.'}"
          </p>
          <div className="mt-8 pt-8 border-t border-white/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-rose-500 flex items-center justify-center text-white border-2 border-white/20">
              <span className="font-black text-xs">!</span>
            </div>
            <p className="text-[10px] text-slate-400 font-bold italic">Dynamic threat analysis shows Enforcers struggle to identify URL spoofing in Phishing missions.</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;
