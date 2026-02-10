
import React, { useState, useEffect } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';

interface ThemedImageProps {
  src: string;
  alt: string;
  className?: string;
  placeholderIcon?: React.ReactNode;
}

const ThemedImage: React.FC<ThemedImageProps> = ({ src, alt, className = "", placeholderIcon }) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!src) return;
    setLoaded(false);
    setError(false);
    
    const img = new Image();
    img.src = src;
    img.onload = () => setLoaded(true);
    img.onerror = () => setError(true);
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-[var(--cyber-bg)] flex items-center justify-center ${className}`}>
      {/* Skeleton / Placeholder */}
      {!loaded && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--cyber-card)] animate-pulse">
           <div className="text-indigo-200 mb-2">
             {placeholderIcon || <Loader2 className="w-12 h-12 animate-spin" />}
           </div>
           <div className="h-2 w-24 bg-indigo-100/20 rounded-full"></div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-50/10">
          <ShieldAlert className="w-12 h-12 text-rose-500 opacity-50 mb-2" />
          <span className="text-[10px] font-black uppercase text-rose-400">Scan Failed</span>
        </div>
      )}

      {/* Actual Image */}
      {src && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-700 ${loaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-110 blur-xl'}`}
        />
      )}
    </div>
  );
};

export default React.memo(ThemedImage);
