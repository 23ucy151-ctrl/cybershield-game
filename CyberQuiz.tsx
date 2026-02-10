
import React, { useState, useEffect, useRef } from 'react';
import { generateQuizSet } from '../services/geminiService';
import { QuizQuestion, Difficulty } from '../types';
import { Brain, ArrowRight, CheckCircle, XCircle, Trophy, HelpCircle } from 'lucide-react';
import FunLoader from '../components/FunLoader';
import { soundService } from '../services/soundService';
// Added missing Badge import
import Badge from '../components/Badge';

interface CyberQuizProps {
  difficulty: Difficulty;
  onComplete: (xp: number) => void;
  onExit: () => void;
  isMuted: boolean;
}

const CyberQuiz: React.FC<CyberQuizProps> = ({ difficulty, onComplete, onExit, isMuted }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      // FETCH OPTIMIZATION: Get full set immediately
      const set = await generateQuizSet(difficulty);
      setQuestions([...set].sort(() => Math.random() - 0.5));
      // PERFORMANCE: No hardcoded delay, transition instantly when ready
      setLoading(false);
      soundService.playQuizPop();
    } catch (e: any) {
      console.error(e);
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [difficulty]);

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === questions[currentIndex].correctIndex) {
      soundService.playQuizCorrect();
      setScore(s => s + 100);
    } else {
      soundService.playQuizWrong();
    }
  };

  const next = () => {
    // PERFORMANCE: Transition is instantaneous as data is already in memory
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelected(null);
      soundService.playQuizPop();
    } else {
      soundService.playQuizFinish();
      setIsFinished(true);
    }
  };

  if (loading) return <FunLoader message="Initializing Threat IQ Scan..." type="shield" isMuted={isMuted} />;

  if (isFinished) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-10 py-20 animate-scaleIn bg-indigo-950 border-8 border-indigo-500/20 rounded-[3rem] shadow-2xl">
        <Trophy className="w-28 h-28 text-yellow-400 mx-auto animate-bounce" />
        <h2 className="text-5xl font-black uppercase italic text-white tracking-tighter">Mission Passed</h2>
        <div className="bg-white/10 p-10 rounded-[2.5rem] border-4 border-white/20 inline-block shadow-inner">
          <p className="text-6xl font-black text-emerald-400">{score} <span className="text-xl">XP</span></p>
        </div>
        <button onClick={() => onComplete(score)} className="block mx-auto bg-indigo-600 px-12 py-5 rounded-2xl font-black uppercase text-white shadow-[0_10px_0_#312e81] hover:scale-105 transition-all tracking-widest btn-cartoon">Upload Score</button>
      </div>
    );
  }

  const q = questions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn mb-20">
      <div className="question-panel p-6 flex justify-between items-center relative overflow-hidden">
        <div className="flex items-center gap-6 z-10">
          <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg border-2 border-white rotate-3"><Brain className="text-white w-8 h-8" /></div>
          <div><h3 className="text-2xl font-black uppercase italic tracking-tighter !text-[var(--text-secondary)]">Question {currentIndex + 1}/{questions.length}</h3></div>
        </div>
        <div className="flex items-center gap-4 z-10">
           <Badge text={difficulty} type="primary" />
           <button onClick={onExit} className="bg-rose-500 text-white px-6 py-2 rounded-xl font-black uppercase text-xs btn-cartoon">Exit</button>
        </div>
      </div>

      <div className="question-panel p-12 space-y-10">
        <h2 className="text-3xl font-black leading-tight italic uppercase tracking-tighter !text-[var(--text-primary)]">{q.question}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {q.options.map((opt, i) => {
            const isCorrect = i === q.correctIndex;
            const isSelected = i === selected;
            let stateStyle = "bg-[var(--cyber-card)] border-[var(--cyber-border)] !text-[var(--text-primary)]";
            if (selected !== null) {
              if (isCorrect) stateStyle = "!bg-emerald-500 !border-emerald-300 !text-white shadow-xl scale-105";
              else if (isSelected) stateStyle = "!bg-rose-500 !border-rose-300 !text-white animate-shake";
              else stateStyle = "opacity-40 grayscale pointer-events-none";
            }
            return (
              <button key={i} onClick={() => handleSelect(i)} disabled={selected !== null} className={`p-8 rounded-[2rem] border-4 text-left font-black transition-all flex items-center justify-between gap-4 text-xl btn-cartoon shadow-md ${stateStyle}`}>
                <span className="flex-1 drop-shadow-sm">{opt}</span>
                {selected !== null && isCorrect && <CheckCircle className="w-8 h-8 flex-shrink-0 text-white" />}
                {selected !== null && isSelected && !isCorrect && <XCircle className="w-8 h-8 flex-shrink-0 text-white" />}
              </button>
            );
          })}
        </div>
        {selected !== null && (
          <div className="animate-scaleIn space-y-8 pt-10 border-t-4 border-[var(--cyber-border)]">
            <div className="p-8 bg-black/5 rounded-[2rem] border-2 border-dashed border-[var(--cyber-border)] !text-[var(--text-primary)]"><p className="text-xl font-bold italic leading-relaxed">"{q.explanation}"</p></div>
            <button onClick={next} className="w-full py-6 rounded-[2.5rem] text-2xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-4 transition-all btn-cartoon">Next Protocol <ArrowRight className="w-8 h-8" /></button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CyberQuiz;
