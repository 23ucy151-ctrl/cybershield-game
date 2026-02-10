
import React, { useEffect, useState, useRef } from 'react';

interface TerminalProps {
  text: string;
  onComplete?: () => void;
}

const Terminal: React.FC<TerminalProps> = ({ text, onComplete }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[index]);
        setIndex(prev => prev + 1);
      }, 15);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text, onComplete]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [displayedText]);

  return (
    <div className="bg-indigo-900 border-8 border-white rounded-[3rem] p-8 font-mono text-sm leading-relaxed shadow-[0_15px_0_#4338ca] relative overflow-hidden">
      <div className="flex items-center gap-3 mb-6 bg-white/10 p-3 rounded-2xl border border-white/10">
        <div className="w-4 h-4 rounded-full bg-rose-500 border-2 border-white"></div>
        <div className="w-4 h-4 rounded-full bg-yellow-400 border-2 border-white"></div>
        <div className="w-4 h-4 rounded-full bg-emerald-500 border-2 border-white"></div>
        <span className="text-white/60 text-[10px] font-black uppercase tracking-tighter ml-2">SYSTEM_OUTPUT_v4</span>
      </div>
      <div ref={containerRef} className="max-h-[300px] overflow-y-auto whitespace-pre-wrap text-emerald-400 font-bold">
        <span className="text-white mr-2">>>></span>
        {displayedText}
        <span className="animate-pulse ml-1 inline-block w-3 h-5 bg-white"></span>
      </div>
    </div>
  );
};

export default Terminal;
