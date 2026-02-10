
import React, { useState, useEffect, useRef } from 'react';
import { Shield, Lock, Terminal, Radio, Volume2, VolumeX, Loader2, Zap } from 'lucide-react';

interface FunLoaderProps {
  message?: string;
  type?: 'shield' | 'lock' | 'hacker' | 'radar';
  isMuted?: boolean;
  onToggleMute?: () => void;
}

const FunLoader: React.FC<FunLoaderProps> = ({ 
  message = "Preparing Your Mission...", 
  type = "shield",
  isMuted = false,
  onToggleMute
}) => {
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Progress bar simulation
    const interval = setInterval(() => {
      setProgress(prev => (prev >= 100 ? 100 : prev + Math.random() * 15));
    }, 200);

    // Audio handling
    if (!isMuted) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 2);
      
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 2);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 2);
      
      return () => {
        oscillator.stop();
        audioCtx.close();
      };
    }

    return () => clearInterval(interval);
  }, [isMuted]);

  const renderIcon = () => {
    const baseClass = "w-24 h-24 transition-all duration-300";
    switch (type) {
      case 'shield': 
        return <Shield className={`${baseClass} text-emerald-400 animate-[bounce_0.6s_infinite] drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]`} />;
      case 'lock': 
        return <Lock className={`${baseClass} text-amber-400 animate-[wobble_0.8s_infinite] drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]`} />;
      case 'hacker': 
        return <Terminal className={`${baseClass} text-indigo-400 animate-[pulse_1s_infinite] drop-shadow-[0_0_15px_rgba(129,140,248,0.5)]`} />;
      case 'radar': 
        return <Radio className={`${baseClass} text-rose-400 animate-spin drop-shadow-[0_0_15px_rgba(251,113,133,0.5)]`} style={{ animationDuration: '2s' }} />;
      default: 
        return <Zap className={`${baseClass} text-yellow-400 animate-pulse`} />;
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[var(--cyber-bg)]/90 backdrop-blur-md animate-fadeIn">
      {/* Cartoon Style Container */}
      <div className="relative p-12 cartoon-card bg-[var(--panel-bg)] flex flex-col items-center gap-8 min-w-[380px] text-center border-8 border-[var(--panel-border)] shadow-[0_20px_0_var(--cyber-shadow)] animate-scaleIn">
        
        {/* Floating Mute Toggle */}
        {onToggleMute && (
          <button 
            onClick={onToggleMute}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/5 hover:bg-black/10 transition-colors"
          >
            {isMuted ? <VolumeX size={20} className="text-muted" /> : <Volume2 size={20} className="text-[var(--text-accent)]" />}
          </button>
        )}

        <div className="relative">
          <div className="absolute -inset-8 bg-[var(--text-accent)]/10 rounded-full blur-2xl animate-pulse"></div>
          {renderIcon()}
        </div>

        <div className="space-y-6 w-full">
          <h2 className="text-3xl font-black uppercase italic tracking-tighter !text-[var(--text-secondary)] animate-pulse">
            {message}
          </h2>
          
          {/* Playful Progress Bar */}
          <div className="relative w-full h-8 bg-black/5 rounded-full border-4 border-[var(--cyber-border)] overflow-hidden p-1 shadow-inner">
             <div 
               className="h-full bg-gradient-to-r from-[var(--btn-primary)] to-[var(--text-accent)] rounded-full transition-all duration-300 ease-out relative"
               style={{ width: `${progress}%` }}
             >
                <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
             </div>
          </div>
          
          <div className="flex items-center justify-center gap-2 font-mono text-xs font-black text-muted tracking-widest uppercase">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Scanning for Vulnerabilities... {Math.round(progress)}%</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes wobble {
          0%, 100% { transform: rotate(-5deg) scale(1); }
          50% { transform: rotate(5deg) scale(1.1); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default FunLoader;
