
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { deepfakePreloadService, DeepfakeRoundData } from '../services/deepfakePreloadService';
import { Eye, PartyPopper, Frown, ArrowRight, Loader2 } from 'lucide-react';
import Badge from '../components/Badge';
import FunLoader from '../components/FunLoader';
import { soundService } from '../services/soundService';
import { Difficulty } from '../types';

const DeepfakeDefender: React.FC<{ onComplete: (xp: number) => void, onExit: () => void, difficulty: Difficulty, isMuted?: boolean }> = ({ onComplete, onExit, difficulty, isMuted = false }) => {
  const [sessionPairs, setSessionPairs] = useState<DeepfakeRoundData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInstructions, setShowInstructions] = useState(true);
  const [selected, setSelected] = useState<'A' | null | 'B'>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [imagesReady, setImagesReady] = useState<{ A: boolean; B: boolean }>({ A: false, B: false });

  const MAX_ROUNDS = useMemo(() => {
    switch (difficulty) {
      case 'Easy': return 3;
      case 'Medium': return 4;
      case 'Hard': return 5;
      default: return 3;
    }
  }, [difficulty]);

  const bootstrapSession = useCallback(async () => {
    setLoading(true);
    try {
      const data = await deepfakePreloadService.loadFullSession(difficulty);
      setSessionPairs(data);
    } catch (e) {
      console.error("[DEEPFAKE] Boot Error", e);
      onExit();
    } finally {
      setLoading(false);
    }
  }, [difficulty, onExit]);

  useEffect(() => { bootstrapSession(); }, [bootstrapSession]);

  const currentPair = useMemo(() => sessionPairs[round - 1] || null, [sessionPairs, round]);
  const nextPair = useMemo(() => sessionPairs[round] || null, [sessionPairs, round]);

  useEffect(() => {
    if (currentPair) setImagesReady({ A: true, B: true });
  }, [currentPair]);

  const handleChoice = (choice: 'A' | 'B') => {
    if (loading || selected || !currentPair) return; 
    setSelected(choice);
    const isCorrect = choice === currentPair.data.aiTarget;
    
    if (isCorrect) {
      soundService.playDeepfakeSuccess();
      const bonus = difficulty === 'Easy' ? 400 : difficulty === 'Medium' ? 600 : 900;
      setScore(s => s + bonus);
      setFeedback("SYNTHETIC ARTIFACT DETECTED");
    } else {
      soundService.playDeepfakeFail();
      setFeedback("AUTHENTICATION ERROR: MISSED THREAT");
    }
  };

  const nextRound = () => {
    if (round >= MAX_ROUNDS) {
      soundService.playDeepfakeRoundEnd();
      onComplete(score);
    } else {
      setSelected(null);
      setFeedback(null);
      setImagesReady({ A: false, B: false });
      setRound(prev => prev + 1);
      soundService.playDeepfakeAppear();
    }
  };

  if (loading) return <FunLoader message="Synchronizing Neural forensic Arrays..." type="radar" isMuted={isMuted} />;

  if (showInstructions) {
    return (
      <div className="max-w-3xl mx-auto space-y-8 animate-scaleIn py-10">
        <div className="cartoon-card p-12 text-center space-y-10 bg-white relative overflow-hidden">
          <div className="flex flex-col items-center gap-6">
            <div className="w-24 h-24 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl border-4 border-white rotate-3">
              <Eye size={48} />
            </div>
            <h2 className="text-4xl font-black uppercase italic tracking-tighter text-indigo-950">Deepfake Defender</h2>
          </div>
          <p className="text-2xl font-bold text-indigo-900 leading-tight bg-indigo-50 p-6 rounded-[2rem] border-2 border-dashed border-indigo-200">
            Identify the REAL photographic face and distinguish it from AI-generated neural reconstructions.
          </p>
          <button onClick={() => setShowInstructions(false)} className="w-full bg-indigo-600 py-6 rounded-[2.5rem] text-3xl font-black uppercase tracking-widest text-white shadow-[0_12px_0_#312e81] btn-cartoon flex items-center justify-center gap-4">
            Start Mission <ArrowRight size={32} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn mb-10">
      {/* Background Buffer: Pre-renders the next round silently to decode the image in advance */}
      {nextPair && (
        <div className="hidden" aria-hidden="true">
          <img src={nextPair.images.A} alt="preload-a" />
          <img src={nextPair.images.B} alt="preload-b" />
        </div>
      )}

      <div className="flex justify-between items-center bg-white p-6 rounded-[3rem] border-8 border-indigo-100 shadow-[0_15px_0_#e0e7ff] cartoon-card">
        <div className="flex items-center gap-6">
          <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg border-2 border-white rotate-3"><Eye className="text-white w-8 h-8" /></div>
          <div>
            <h2 className="text-3xl font-black italic uppercase tracking-tighter text-indigo-950">Deepfake Defender</h2>
            <p className="font-bold uppercase text-xs text-muted">Scan {round}/{MAX_ROUNDS} • Level: {difficulty}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge text={`${score} XP`} type="success" />
          <button onClick={onExit} className="bg-rose-500 px-6 py-2 rounded-2xl border-4 border-rose-600 btn-cartoon font-black uppercase text-xs">Terminate</button>
        </div>
      </div>

      <div className="bg-white rounded-[4rem] border-8 border-indigo-100 p-8 cartoon-card relative min-h-[600px]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {(['A', 'B'] as const).map((key) => {
            const isTarget = currentPair?.data.aiTarget === key;
            const isSelected = selected === key;
            const isLoaded = imagesReady[key];
            
            let cardClass = "border-white hover:border-indigo-400 cursor-pointer shadow-xl";
            if (selected) {
              if (isSelected) cardClass = isTarget ? "border-emerald-500 scale-[1.02]" : "border-rose-500 animate-shake";
              else cardClass = isTarget ? "border-emerald-400 opacity-90 scale-95" : "opacity-20 grayscale";
            }

            return (
              <div 
                key={`${round}-${key}`}
                onClick={() => handleChoice(key)}
                className={`relative group rounded-[3.5rem] overflow-hidden border-8 transition-all h-[540px] bg-indigo-950 flex items-center justify-center ${cardClass}`}
              >
                {!isLoaded && !selected && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-indigo-900">
                    <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
                  </div>
                )}
                <img 
                  src={currentPair?.images[key]} 
                  alt="Forensic Asset" 
                  onLoad={() => setImagesReady(prev => ({...prev, [key]: true}))}
                  className={`w-full h-full object-cover select-none transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`} 
                />
                <div className="absolute top-6 left-6 w-14 h-14 rounded-3xl bg-indigo-950/90 backdrop-blur shadow-2xl flex items-center justify-center border-4 border-white font-black text-white text-xl italic">
                  {key}
                </div>
              </div>
            );
          })}
        </div>

        {feedback && currentPair && (
          <div className="mt-12 p-10 bg-indigo-950 rounded-[3.5rem] border-8 border-white text-white space-y-8 animate-scaleIn shadow-2xl relative z-10">
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className={`p-10 rounded-[2.5rem] bg-white shadow-2xl rotate-3 ${selected === currentPair.data.aiTarget ? 'text-emerald-500' : 'text-rose-500'}`}>
                {selected === currentPair.data.aiTarget ? <PartyPopper size={84} /> : <Frown size={84} />}
              </div>
              <div className="flex-1 space-y-6">
                <h3 className={`text-4xl font-black uppercase italic tracking-tighter leading-none ${selected === currentPair.data.aiTarget ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {feedback}
                </h3>
                <div className="flex flex-wrap gap-4">
                  {currentPair.data.detectionTips.map((tip, i) => (
                    <div key={i} className="bg-indigo-900/80 px-5 py-3 rounded-2xl text-[12px] font-black uppercase border border-white/20 text-indigo-50">
                      {tip}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={nextRound} className="w-full bg-emerald-500 hover:bg-emerald-400 px-6 py-8 rounded-[3rem] text-3xl font-black uppercase tracking-widest transition-all shadow-[0_15px_0_#047857] btn-cartoon flex items-center justify-center gap-4">
              {round >= MAX_ROUNDS ? 'Finalize Report' : 'Next Protocol'} <ArrowRight size={32} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeepfakeDefender;
