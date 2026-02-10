
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Shield, Zap, Skull, ShieldCheck, AlertCircle, Database, Lock, Mail, Trophy, HelpCircle, Wifi, Key, PartyPopper, Frown, ArrowRight } from 'lucide-react';
import Badge from '../components/Badge';
import ThemedImage from '../components/ThemedImage';
import FunLoader from '../components/FunLoader';
import { soundService } from '../services/soundService';
import { AssetLoader } from '../services/assetLoader';
import { getSystemConfig } from '../services/authService';
import { Difficulty } from '../types';
import { hackerDefenderService, Attack, DefenseOption } from '../services/hackerDefenderService';

const TOTAL_ROUNDS = 4;

const HackerVsDefender: React.FC<{ onComplete: (xp: number) => void, onExit: () => void, isMuted: boolean, difficulty: Difficulty }> = ({ onComplete, onExit, isMuted, difficulty }) => {
  const [activeAttack, setActiveAttack] = useState<Attack | null>(null);
  const [shuffledOptions, setShuffledOptions] = useState<DefenseOption[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean, msg: string, selectedId?: string } | null>(null);
  const [timer, setTimer] = useState(10);
  const [showHint, setShowHint] = useState(false);
  const [smash, setSmash] = useState(false);
  const [health, setHealth] = useState(difficulty === 'Easy' ? 5 : difficulty === 'Medium' ? 3 : 1);
  const [loading, setLoading] = useState(true);

  const availableAttacksRef = useRef<Attack[]>([]);
  const config = getSystemConfig();
  
  const preloadNext = useCallback(() => {
    const nextAttack = availableAttacksRef.current[availableAttacksRef.current.length - 1];
    if (nextAttack?.imageUrl) {
      AssetLoader.preloadNextRound(nextAttack.imageUrl);
    }
  }, []);

  const bootstrapGame = useCallback(async () => {
    setLoading(true);
    try {
      const missionData = await hackerDefenderService.getHackerVsDefenderQuestions(difficulty);
      availableAttacksRef.current = [...missionData].reverse(); // Reverse so we can pop
      
      const first = availableAttacksRef.current.pop() || null;
      if (first) {
        setShuffledOptions([...first.options].sort(() => Math.random() - 0.5));
        setActiveAttack(first);
        preloadNext();
        soundService.playHackerAttackAlert();
      }
      
      console.debug(`[HACKER_DEF] Bootstrapped with ${missionData.length} questions for ${difficulty}.`);
    } catch (e) {
      console.error("[HACKER_DEF] Boot Failure", e);
    } finally {
      setTimeout(() => setLoading(false), 1000);
    }
  }, [difficulty, preloadNext]);

  useEffect(() => {
    bootstrapGame();
  }, [bootstrapGame]);

  useEffect(() => {
    if (!activeAttack || feedback || isGameOver || loading) return;
    const interval = setInterval(() => {
      setTimer(t => {
        if (t <= 0) {
          handleDefense('TIMEOUT');
          return 0;
        }
        return t - 0.1;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [activeAttack, feedback, isGameOver, loading]);

  const handleDefense = (defenseId: string) => {
    if (!activeAttack || feedback) return;
    const selectedOption = shuffledOptions.find(o => o.id === defenseId);
    const isCorrect = selectedOption?.isCorrect || false;

    if (isCorrect) {
      soundService.playHackerDefenseBlock();
      setSmash(true);
      const hintPenalty = showHint ? 50 : 0;
      let multiplier = difficulty === 'Easy' ? 1 : difficulty === 'Hard' ? 3 : 2;
      setScore(s => s + Math.ceil((Math.ceil(timer * 10) + 100 - hintPenalty) * multiplier));
      setFeedback({ correct: true, msg: selectedOption!.explanation, selectedId: defenseId });
    } else {
      soundService.playHackerError();
      setHealth(h => {
        const newH = h - 1;
        if (newH <= 0) {
          setTimeout(() => {
            setIsGameOver(true);
          }, 2000);
        }
        return newH;
      });
      const correctOption = activeAttack.options.find(o => o.isCorrect);
      const msg = defenseId === 'TIMEOUT' 
        ? `TIME OUT! Correct move: ${correctOption?.text}`
        : `THREAT BREACHED! ${selectedOption?.explanation || ''} Correct move: ${correctOption?.text}`;
      setFeedback({ correct: false, selectedId: defenseId, msg });
    }
  };

  const next = () => {
    setLoading(true);
    setTimeout(() => {
      setSmash(false);
      setShowHint(false);
      setFeedback(null);
      const nextAttack = availableAttacksRef.current.pop() || null;
      
      if (!nextAttack || round >= TOTAL_ROUNDS) {
        soundService.playHackerVictory();
        setIsGameOver(true);
        setLoading(false);
        return;
      }

      setRound(r => r + 1);
      let baseTime = difficulty === 'Easy' ? 20 : difficulty === 'Hard' ? 10 : 15;
      setTimer(Math.max(baseTime - (round * 0.5), 5));
      setShuffledOptions([...nextAttack.options].sort(() => Math.random() - 0.5));
      setActiveAttack(nextAttack);
      preloadNext();
      soundService.playHackerAttackAlert();
      setLoading(false);
    }, 1200);
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'skull': return <Skull size={100} />;
      case 'zap': return <Zap size={100} />;
      case 'key': return <Key size={100} />;
      case 'wifi': return <Wifi size={100} />;
      case 'mail': return <Mail size={100} />;
      default: return <Shield size={100} />;
    }
  };

  if (loading) return <FunLoader message="Initializing Defensive Uplink..." type="radar" isMuted={isMuted} />;

  if (isGameOver) {
    return (
      <div className="flex flex-col items-center justify-center space-y-8 text-center py-20 animate-fadeIn bg-[var(--cyber-bg)] rounded-[4rem] border-8 border-[var(--cyber-border)] mx-auto max-w-3xl">
        <div className="p-8 bg-yellow-400 rounded-full border-4 border-white shadow-xl animate-bounce">
          <Trophy className="w-24 h-24 text-indigo-900" />
        </div>
        <h2 className="text-6xl font-black uppercase text-[var(--text-secondary)] tracking-tighter drop-shadow-lg">MISSION END</h2>
        <div className="bg-[var(--cyber-card)] p-10 rounded-[3rem] border-4 border-[var(--cyber-border)] inline-block shadow-2xl scale-110">
          <p className="text-7xl font-black text-[var(--text-primary)] tracking-tighter">{score}<span className="text-2xl ml-2 uppercase text-muted">XP</span></p>
        </div>
        <button onClick={() => onComplete(score)} className="bg-emerald-500 hover:bg-emerald-400 px-16 py-6 rounded-[2.5rem] text-2xl font-black uppercase text-white transition-all shadow-[0_10px_0_#059669] btn-cartoon">Claim Data</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto h-[700px] flex flex-col bg-[var(--cyber-bg)] border-8 border-white rounded-[4rem] overflow-hidden shadow-2xl relative">
      <div className="p-6 flex justify-between items-center bg-[var(--cyber-card)] border-b-8 border-[var(--cyber-border)] z-20">
        <div className="flex items-center gap-6">
          <div className="bg-indigo-600 text-white px-6 py-2 rounded-full font-black text-lg italic tracking-tighter shadow-lg uppercase tracking-widest">
            Protocol {round}/{TOTAL_ROUNDS}
          </div>
          <div className="flex gap-2 items-center">
             <span className="text-xs font-black text-muted uppercase tracking-widest">Shields:</span>
             {[...Array(difficulty === 'Easy' ? 5 : 3)].map((_, i) => (
               <div key={i} className={`w-6 h-6 rounded-full border-2 border-indigo-100 transition-all duration-500 ${i < health ? 'bg-pink-500 shadow-lg scale-110' : 'bg-slate-200 opacity-30'}`}></div>
             ))}
          </div>
          <span className="font-black text-[var(--text-accent)] text-3xl tracking-tighter ml-4">{score} XP</span>
        </div>
        <div className="flex items-center gap-4">
          {config.globalHintsEnabled && (
            <button onClick={() => setShowHint(true)} className="w-12 h-12 flex items-center justify-center bg-yellow-400 hover:bg-yellow-300 rounded-2xl text-indigo-900 transition-all shadow-md active:translate-y-1"><HelpCircle size={24} /></button>
          )}
          <button onClick={onExit} className="text-white font-black uppercase text-xs px-6 py-3 bg-rose-500 rounded-2xl border-4 border-rose-600 shadow-lg">Abort</button>
        </div>
      </div>

      <div className="flex flex-1 relative bg-[var(--cyber-bg)]">
        <div className="w-1/2 flex flex-col items-center justify-center space-y-12 relative overflow-hidden">
          <div className={`w-64 h-64 rounded-[4rem] bg-[var(--cyber-card)] border-8 transition-all duration-500 transform ${smash ? 'scale-150 rotate-[45deg] opacity-0' : 'border-[var(--cyber-border)] shadow-[0_20px_0_var(--cyber-shadow)]'} ${!feedback ? 'animate-pulse' : ''}`}>
              {activeAttack?.imageUrl ? (
                <ThemedImage src={activeAttack.imageUrl} alt={activeAttack.name} className="w-full h-full rounded-[3.5rem]" placeholderIcon={getIconComponent(activeAttack.icon)} />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-rose-500">
                   {getIconComponent(activeAttack?.icon || 'shield')}
                </div>
              )}
          </div>
          {showHint && activeAttack && (
            <div className="absolute top-4 left-4 right-4 bg-yellow-100 border-2 border-yellow-400 p-4 rounded-2xl animate-scaleIn z-10 font-bold text-xs text-indigo-900">
              HINT: {activeAttack.hint}
            </div>
          )}
          <div className="text-center space-y-4 px-10">
            <h3 className="text-5xl font-black italic uppercase text-[var(--text-primary)] tracking-tighter drop-shadow-md">{activeAttack?.name}</h3>
            <Badge text={activeAttack?.category || ''} type="error" />
          </div>
          <div className="w-80 bg-[var(--cyber-card)] p-2 rounded-full border-4 border-[var(--cyber-border)]">
             <div className="h-4 bg-gradient-to-r from-rose-400 to-pink-500 rounded-full transition-all" style={{ width: `${(timer / (difficulty === 'Easy' ? 20 : difficulty === 'Hard' ? 10 : 15)) * 100}%` }} />
          </div>
        </div>

        <div className="w-1/2 bg-[var(--cyber-card)] flex flex-col items-center justify-center p-12 border-l-8 border-[var(--cyber-border)] relative overflow-y-auto">
          <div className="flex flex-col gap-6 w-full max-w-lg">
            {shuffledOptions.map((opt) => {
              const isSelected = feedback?.selectedId === opt.id;
              const isCorrect = isSelected && feedback?.correct;
              const isWrong = isSelected && !feedback?.correct;
              const isRevealedCorrect = !isSelected && feedback && !feedback.correct && opt.isCorrect;
              return (
                <button key={opt.id} onClick={() => handleDefense(opt.id)} disabled={!!feedback} className={`group relative flex items-center gap-6 p-6 rounded-[2.5rem] border-4 transition-all duration-300 text-left ${feedback && !isSelected && !isRevealedCorrect ? 'opacity-30 scale-95' : 'hover:scale-[1.03] active:scale-95 cursor-pointer shadow-lg'} ${isCorrect ? `bg-emerald-500 border-white text-white scale-105 animate-bounce shadow-xl` : ''} ${isWrong ? 'bg-rose-500 border-white text-white scale-95 animate-shake shadow-xl' : ''} ${isRevealedCorrect ? 'border-emerald-500 border-8 bg-white/80 animate-pulse text-indigo-900' : 'bg-[var(--cyber-card)] border-[var(--cyber-border)] text-[var(--text-primary)] shadow-sm'}`}>
                  <span className="text-lg font-black uppercase tracking-tighter leading-tight drop-shadow-sm">{opt.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        {feedback && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn p-6">
            <div className={`w-full max-w-xl p-10 rounded-[4rem] border-8 border-white text-center space-y-6 animate-scaleIn shadow-2xl ${feedback.correct ? 'bg-emerald-500' : 'bg-rose-500'}`}>
               <div className="flex justify-center"><div className="bg-white p-8 rounded-full shadow-2xl">{feedback.correct ? <PartyPopper size={60} className="text-emerald-500 animate-bounce" /> : <Frown size={60} className="text-rose-500 animate-shake" />}</div></div>
               <div className="space-y-4">
                 <h4 className="text-5xl font-black uppercase text-white tracking-tighter drop-shadow-lg">{feedback.correct ? 'SUCCESS!' : 'FAILURE!'}</h4>
                 <div className="bg-black/10 p-6 rounded-[2rem] border border-white/20"><p className="text-white text-lg font-bold leading-relaxed">{feedback.msg}</p></div>
               </div>
               <button onClick={next} className="w-full py-5 rounded-[2.5rem] bg-indigo-950 text-white font-black uppercase tracking-widest shadow-xl btn-cartoon text-xl">PROCEED <ArrowRight size={24} className="inline ml-2" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HackerVsDefender;
