
import React from 'react';
import { Shield, Lock, Cpu, Search, Brain, Zap, Loader2 } from 'lucide-react';

interface GlobalLoaderProps {
  message?: string;
  type?: 'shield' | 'lock' | 'cpu' | 'scan' | 'brain' | 'default';
}

const GlobalLoader: React.FC<GlobalLoaderProps> = ({ message = "Initializing Systems...", type = "default" }) => {
  const getIcon = () => {
    const iconClass = "w-20 h-20 text-[var(--text-accent)]";
    switch (type) {
      case 'shield': return <Shield className={`${iconClass} animate-bounce`} />;
      case 'lock': return <Lock className={`${iconClass} animate-[bounce_1s_infinite]`} />;
      case 'cpu': return <Cpu className={`${iconClass} animate-spin`} style={{ animationDuration: '3s' }} />;
      case 'scan': return <Search className={`${iconClass} animate-pulse`} />;
      case 'brain': return <Brain className={`${iconClass} animate-pulse`} />;
      default: return <Zap className={`${iconClass} animate-pulse`} />;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--cyber-bg)] transition-opacity duration-500">
      {/* Background Decorative Grid/Radar Pulse */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border-4 border-[var(--text-accent)] rounded-full animate-ping opacity-10"></div>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border-2 border-[var(--text-accent)] rounded-full animate-pulse opacity-20"></div>
      </div>

      {/* Main Animated Content */}
      <div className="relative p-12 cartoon-card flex flex-col items-center gap-8 min-w-[320px] animate-scaleIn">
        <div className="relative">
          <div className="absolute -inset-4 bg-[var(--text-accent)] opacity-20 blur-xl rounded-full animate-pulse"></div>
          {getIcon()}
          <div className="absolute top-0 right-0">
             <Loader2 className="w-8 h-8 text-[var(--text-secondary)] animate-spin" />
          </div>
        </div>

        <div className="text-center space-y-4">
          <h2 className="text-2xl font-black uppercase italic tracking-tighter !text-[var(--text-secondary)]">
            {message}
          </h2>
          <div className="w-48 h-3 bg-black/10 rounded-full overflow-hidden border-2 border-[var(--cyber-border)]">
             <div className="h-full bg-[var(--text-accent)] animate-[loading_2s_infinite_easeInOut]"></div>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest !text-[var(--text-muted)] animate-pulse">
            Establishing Secure Link...
          </p>
        </div>
      </div>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(0); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default GlobalLoader;
