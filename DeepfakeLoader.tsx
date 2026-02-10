
import React, { useState, useEffect } from 'react';
import { Scan, ShieldAlert, Cpu, Database, Eye } from 'lucide-react';

interface DeepfakeLoaderProps {
  message?: string;
  isMuted?: boolean;
}

const DeepfakeLoader: React.FC<DeepfakeLoaderProps> = ({ 
  message = "Initializing Deepfake Analysis Engine..."
}) => {
  const [dots, setDots] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 98) return 98;
        return prev + Math.random() * 5;
      });
    }, 150);

    return () => {
      clearInterval(dotsInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-indigo-950 overflow-hidden rounded-[3.5rem] animate-fadeIn">
      {/* Background Matrix/Grid Effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, #4f46e5 1px, transparent 0)',
          backgroundSize: '32px 32px'
        }}></div>
      </div>

      {/* Scanning Visuals */}
      <div className="relative w-80 h-80 mb-12">
        {/* Rotating Digital Frames */}
        <div className="absolute inset-0 border-4 border-dashed border-indigo-400/30 rounded-full animate-[spin_10s_linear_infinite]"></div>
        <div className="absolute inset-4 border-2 border-indigo-500/20 rounded-full animate-[spin_6s_linear_infinite_reverse]"></div>
        
        {/* Central Scan Area */}
        <div className="absolute inset-10 bg-indigo-900/40 rounded-3xl border-4 border-indigo-400/50 shadow-[0_0_30px_rgba(129,140,248,0.3)] flex items-center justify-center overflow-hidden">
          <Eye className="w-24 h-24 text-indigo-400 animate-pulse" />
          
          {/* Vertical Scan Line */}
          <div className="absolute inset-x-0 h-1 bg-indigo-400 shadow-[0_0_15px_#818cf8] animate-[scanMove_2.5s_ease-in-out_infinite]"></div>
          
          {/* Facial Landmark Points (Simulated) */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <div 
                key={i} 
                className="absolute w-1.5 h-1.5 bg-indigo-300 rounded-full animate-ping"
                style={{
                  top: `${Math.random() * 80 + 10}%`,
                  left: `${Math.random() * 80 + 10}%`,
                  animationDelay: `${Math.random() * 2}s`
                }}
              ></div>
            ))}
          </div>
        </div>

        {/* Corner Brackets */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-400 rounded-tl-xl"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-indigo-400 rounded-tr-xl"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-indigo-400 rounded-bl-xl"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-400 rounded-br-xl"></div>
      </div>

      {/* Technical Status Text */}
      <div className="text-center space-y-6 max-w-md px-10 relative z-10">
        <div className="flex items-center justify-center gap-4 mb-2">
          <Scan className="w-5 h-5 text-indigo-400" />
          <h2 className="text-xl font-black uppercase italic tracking-widest text-white">
            {message}{dots}
          </h2>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-indigo-300">
            <span className="flex items-center gap-2"><Cpu size={12} /> Neural Processor Active</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-3 bg-indigo-900 rounded-full border-2 border-indigo-700/50 overflow-hidden p-0.5">
            <div 
              className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter text-indigo-500/80 italic">
            <span>SIG_INT_VERIFIED</span>
            <span>MEM_BUFFER_READY</span>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-center gap-8 opacity-40">
           <Database className="w-4 h-4 text-indigo-400 animate-pulse" />
           <ShieldAlert className="w-4 h-4 text-indigo-400 animate-pulse" style={{ animationDelay: '0.5s' }} />
           <Scan className="w-4 h-4 text-indigo-400 animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
      </div>

      <style>{`
        @keyframes scanMove {
          0%, 100% { transform: translateY(-160px); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(160px); }
        }
      `}</style>
    </div>
  );
};

export default DeepfakeLoader;
