
import React from 'react';

const MailGuardLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4 animate-fadeIn">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-indigo-200 rounded-2xl"></div>
        <div className="absolute inset-0 border-4 border-indigo-600 rounded-2xl border-t-transparent animate-spin"></div>
        <div className="absolute inset-4 bg-indigo-100 rounded-lg animate-pulse"></div>
      </div>
      <div className="space-y-2 text-center">
        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Mail Gateway</p>
        <p className="text-xs font-bold text-slate-500 animate-pulse">Scanning Protocols...</p>
      </div>
    </div>
  );
};

export default MailGuardLoader;
