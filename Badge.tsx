
import React from 'react';

interface BadgeProps {
  text: string;
  type?: 'primary' | 'success' | 'warning' | 'error';
}

const Badge: React.FC<BadgeProps> = ({ text, type = 'primary' }) => {
  const styles = {
    primary: 'bg-blue-500 text-white border-blue-600',
    success: 'bg-emerald-500 text-white border-emerald-600',
    warning: 'bg-amber-400 text-indigo-900 border-amber-500',
    error: 'bg-rose-500 text-white border-rose-600',
  };

  return (
    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-b-4 shadow-sm ${styles[type]}`}>
      {text}
    </span>
  );
};

export default Badge;
