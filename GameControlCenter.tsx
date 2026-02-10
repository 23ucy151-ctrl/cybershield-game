
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Settings, Shield, Power, Gauge, Zap, Sparkles, Loader2, AlertCircle, Save, CheckCircle2 } from 'lucide-react';
import { SystemConfig, Difficulty } from '../types';
import { gameControlService } from '../services/gameControlService';
import Badge from './Badge';

interface GameControlCenterProps {
  adminUsername: string;
}

const ControlSkeleton = () => (
  <div className="space-y-6 animate-pulse opacity-50 pointer-events-none">
    <div className="h-8 w-64 bg-slate-800 rounded-lg"></div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-24 bg-slate-900 border border-slate-800 rounded-3xl"></div>
      ))}
    </div>
  </div>
);

const GameControlCenter: React.FC<GameControlCenterProps> = ({ adminUsername }) => {
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [permissionVerified, setPermissionVerified] = useState(false);

  const bootstrap = useCallback(async () => {
    // Only show loading if we haven't bootstrapped yet
    if (!config) setLoading(true);
    setError(null);

    try {
      // Step 1: Pre-warm service
      await gameControlService.preWarm();
      
      // Step 2: Bootstrap Config with tiered priority
      const data = await gameControlService.bootstrapConfig();
      setConfig(data);
      
      // Step 3: Verify Admin Permission (Delayed Simulation)
      setTimeout(() => setPermissionVerified(true), 1500);

      console.debug("[GAME_CONTROL] UI Render Success");
    } catch (e) {
      console.error("[GAME_CONTROL] Initialization Failure:", e);
      if (retryCount < 2) {
        setRetryCount(prev => prev + 1);
        setTimeout(bootstrap, 1000);
      } else {
        setError("UPLINK_TIMEOUT: Settings could not be synchronized.");
      }
    } finally {
      setLoading(false);
    }
  }, [retryCount, config]);

  useEffect(() => {
    bootstrap();

    // Background Config Watcher
    const watcher = setInterval(() => {
      console.debug("[GAME_CONTROL] Checking config freshness...");
      gameControlService.bootstrapConfig().then(freshData => {
        if (JSON.stringify(freshData) !== JSON.stringify(config)) {
          console.debug("[GAME_CONTROL] Remote update detected. Syncing...");
          setConfig(freshData);
        }
      });
    }, 5000);

    return () => clearInterval(watcher);
  }, [bootstrap, config]);

  const handleToggle = async (gameId: keyof SystemConfig['gamesEnabled']) => {
    if (!config || !permissionVerified) return;
    
    const newConfig = {
      ...config,
      gamesEnabled: {
        ...config.gamesEnabled,
        [gameId]: !config.gamesEnabled[gameId]
      }
    };
    
    setConfig(newConfig);
    await gameControlService.saveConfig(adminUsername, newConfig);
  };

  const handleGlobalToggle = async (key: keyof Pick<SystemConfig, 'globalHintsEnabled' | 'globalSoundEnabled' | 'registrationEnabled' | 'dynamicDeepfakeEnabled'>) => {
    if (!config || !permissionVerified) return;
    
    const newConfig = {
      ...config,
      [key]: !config[key]
    };
    
    setConfig(newConfig);
    await gameControlService.saveConfig(adminUsername, newConfig);
  };

  const handleDifficultyChange = async (gameId: keyof SystemConfig['defaultDifficulties'], diff: Difficulty) => {
    if (!config || !permissionVerified) return;
    
    const newConfig = {
      ...config,
      defaultDifficulties: {
        ...config.defaultDifficulties,
        [gameId]: diff
      }
    };
    
    setConfig(newConfig);
    await gameControlService.saveConfig(adminUsername, newConfig);
  };

  if (error) {
    return (
      <div className="bg-amber-950/20 border-4 border-amber-500/50 p-16 rounded-[3rem] text-center space-y-6">
        <AlertCircle size={64} className="text-amber-500 mx-auto" />
        <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Control Link Failed</h2>
        <p className="text-amber-400 font-mono text-sm uppercase">{error}</p>
        <button onClick={() => { setRetryCount(0); bootstrap(); }} className="bg-amber-500 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs">Manual Sync</button>
      </div>
    );
  }

  // Safe UI: If loading takes too long, render skeleton
  if (loading && !config) {
    return (
      <div className="space-y-12">
        <div className="flex items-center gap-4">
          <Loader2 className="animate-spin text-indigo-500" />
          <p className="text-slate-500 font-black uppercase text-xs tracking-widest">Synchronizing Game Settings...</p>
        </div>
        <ControlSkeleton />
      </div>
    );
  }

  const games = [
    { id: 'game-1', name: 'Hacker vs Defender' },
    { id: 'game-2', name: 'Deepfake Defender' },
    { id: 'game-3', name: 'Cyber IQ' },
    { id: 'game-4', name: 'Mail Guard' }
  ] as const;

  return (
    <div className="space-y-12 animate-fadeIn relative pb-20">
      {/* Toast Notification */}
      {showSavedToast && (
        <div className="fixed bottom-10 right-10 bg-emerald-500 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-scaleIn z-[100] border-4 border-white">
          <CheckCircle2 /> <span className="font-black uppercase text-xs">Settings Deployed</span>
        </div>
      )}

      {/* Permission Warning */}
      {!permissionVerified && (
        <div className="bg-indigo-600/20 border-2 border-indigo-500/30 p-4 rounded-2xl flex items-center gap-4 animate-pulse">
          <Shield className="text-indigo-400" size={20} />
          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Verifying Admin Access Nodes...</p>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Logic Gateways</h2>
          <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest mt-2">Active System Configuration</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge text="LIVE CONTROL" type="primary" />
          {permissionVerified ? <Badge text="ACCESS VERIFIED" type="success" /> : <Badge text="PENDING VERIFICATION" type="warning" />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Mission Toggles */}
        <div className="bg-slate-900 p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
          <h3 className="text-xl font-black text-indigo-400 uppercase tracking-widest flex items-center gap-3 italic">
            <Power /> Mission Deployment
          </h3>
          <div className="grid grid-cols-1 gap-6">
            {games.map(game => (
              <div key={game.id} className="flex items-center justify-between p-6 bg-black/40 rounded-[2rem] border border-white/5 group hover:border-indigo-500/30 transition-all">
                <div className="space-y-1">
                  <p className="font-black text-white uppercase italic text-sm group-hover:text-indigo-400 transition-colors">{game.name}</p>
                  <div className="flex gap-2">
                    {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(d => (
                      <button
                        key={d}
                        onClick={() => handleDifficultyChange(game.id as any, d)}
                        disabled={!permissionVerified}
                        className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md transition-all ${
                          config?.defaultDifficulties[game.id] === d 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-slate-800 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <button 
                  disabled={!permissionVerified}
                  onClick={() => handleToggle(game.id as any)}
                  className={`w-14 h-8 rounded-full relative transition-all shadow-inner ${config?.gamesEnabled[game.id] ? 'bg-emerald-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1.5 w-5 h-5 bg-white rounded-full transition-all shadow-md ${config?.gamesEnabled[game.id] ? 'right-1.5' : 'left-1.5'}`}></div>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Global Logic Switches */}
        <div className="bg-slate-900 p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
          <h3 className="text-xl font-black text-amber-500 uppercase tracking-widest flex items-center gap-3 italic">
            <Settings /> Global Logic
          </h3>
          <div className="space-y-6">
            {[
              { id: 'globalHintsEnabled', label: 'Tactical Hints', icon: <Sparkles className="text-amber-400" size={14} /> },
              { id: 'globalSoundEnabled', label: 'Audio Feedback', icon: <Zap className="text-indigo-400" size={14} /> },
              { id: 'registrationEnabled', label: 'New Enrollment', icon: <Shield className="text-emerald-400" size={14} /> },
              { id: 'dynamicDeepfakeEnabled', label: 'Dynamic Neural Gen', icon: <Gauge className="text-pink-400" size={14} /> }
            ].map(item => (
              <div key={item.id} className="flex justify-between items-center border-b border-white/5 pb-6 last:border-0 last:pb-0">
                <span className="font-bold text-slate-400 uppercase text-[10px] flex items-center gap-3">
                  {item.icon} {item.label}
                </span>
                <button 
                  disabled={!permissionVerified}
                  onClick={() => handleGlobalToggle(item.id as any)}
                  className={`w-12 h-7 rounded-full relative transition-all ${config?.[item.id as keyof SystemConfig] ? 'bg-indigo-600' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-1.5 w-4 h-4 bg-white rounded-full transition-all ${config?.[item.id as keyof SystemConfig] ? 'right-1.5' : 'left-1.5'}`}></div>
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-8 border-t border-white/5">
             <div className="bg-amber-900/10 border border-amber-500/20 p-6 rounded-[2rem] flex items-start gap-4">
                <AlertCircle className="text-amber-500 flex-shrink-0" size={20} />
                <p className="text-[9px] font-bold text-slate-500 uppercase leading-relaxed">
                  Notice: Modification of Logic Gateways affects all active Operatives in real-time. Use with discretion during live training sessions.
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameControlCenter;
