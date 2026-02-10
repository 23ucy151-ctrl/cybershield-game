
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { mailDataService } from '../services/MailDataService';
import { PhishingScenario, Difficulty } from '../types';
import { Mail, AlertTriangle, ShieldCheck, ArrowRight, PartyPopper, Frown } from 'lucide-react';
import Badge from '../components/Badge';
import { soundService } from '../services/soundService';
import MailGuardLoader from '../components/MailGuardLoader';

interface PhishingMissionProps {
  onComplete: (xp: number) => void;
  onExit: () => void;
  difficulty: Difficulty;
}

// Optimized Email Component with Memoization
const EmailDisplay = React.memo(({ scenario, onDecision, feedback }: { 
  scenario: PhishingScenario; 
  onDecision: (isPhish: boolean) => void;
  feedback: any;
}) => (
  <div className="cartoon-card overflow-hidden relative animate-fadeIn">
    <div className="bg-black/5 p-8 border-b-4 border-white/10 space-y-4">
      <div className="flex items-center gap-4">
        <span className="bg-indigo-600 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">From:</span>
        <span className="font-bold text-lg opacity-90">{scenario.sender}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="bg-white/10 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">Subject:</span>
        <span className="font-black text-xl italic drop-shadow-sm">{scenario.subject}</span>
      </div>
    </div>
    
    <div className="p-10 min-h-[280px] bg-white text-indigo-950 rounded-b-[2rem]">
      <p className="text-xl font-bold leading-relaxed whitespace-pre-wrap italic">
        "{scenario.body}"
      </p>
    </div>

    <div className="p-10 bg-black/5 border-t-4 border-white/10 flex flex-col md:flex-row items-center justify-between gap-8">
      {!feedback ? (
        <div className="flex w-full items-center justify-between">
          <p className="font-black uppercase text-xs tracking-widest opacity-60">Security Analysis Required</p>
          <div className="flex gap-4">
            <button 
              onClick={() => onDecision(true)}
              className="bg-rose-500 text-white px-10 py-5 rounded-3xl font-black uppercase tracking-widest text-lg shadow-[0_8px_0_#be123c] btn-cartoon border-rose-400"
            >
              <AlertTriangle className="w-6 h-6 inline mr-2" /> IT'S FAKE
            </button>
            <button 
              onClick={() => onDecision(false)}
              className="bg-emerald-500 text-white px-10 py-5 rounded-3xl font-black uppercase tracking-widest text-lg shadow-[0_8px_0_#047857] btn-cartoon border-emerald-400"
            >
              <ShieldCheck className="w-6 h-6 inline mr-2" /> IT'S SAFE
            </button>
          </div>
        </div>
      ) : (
        <div className={`w-full flex flex-col md:flex-row items-center justify-between gap-6 p-8 rounded-[2.5rem] border-4 animate-scaleIn shadow-2xl ${
          feedback.correct ? 'bg-emerald-600 border-white text-white' : 'bg-rose-600 border-white text-white'
        }`}>
          <div className="flex items-center gap-6">
             <div className="bg-white p-4 rounded-full text-indigo-950">
               {feedback.correct ? <PartyPopper size={48} /> : <Frown size={48} />}
             </div>
             <div className="space-y-1">
                <p className="text-2xl font-black uppercase italic tracking-tighter">{feedback.message}</p>
                <div className="flex flex-wrap gap-2">
                  {scenario.redFlags.map((flag, i) => (
                    <span key={i} className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase border border-white/30">{flag}</span>
                  ))}
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  </div>
));

const PhishingMission: React.FC<PhishingMissionProps> = ({ onComplete, onExit, difficulty }) => {
  const [scenario, setScenario] = useState<PhishingScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [round, setRound] = useState(1);
  const [totalCorrect, setTotalCorrect] = useState(0);

  const maxRounds = useMemo(() => 
    difficulty === 'Easy' ? 3 : difficulty === 'Medium' ? 5 : 8, 
  [difficulty]);

  const loadScenario = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const data = await mailDataService.getNextScenario(difficulty);
      setScenario(data);
    } catch (e) {
      console.error("Failed to fetch scenario", e);
    } finally {
      setLoading(false);
    }
  }, [difficulty]);

  useEffect(() => {
    loadScenario();
  }, [loadScenario]);

  const handleDecision = useCallback((isPhish: boolean) => {
    if (!scenario) return;
    const correct = isPhish === scenario.isPhish;
    
    if (correct) {
      setTotalCorrect(prev => prev + 1);
      soundService.playQuizCorrect();
    } else {
      soundService.playRandomWrongSound();
    }
    
    setFeedback({
      correct,
      message: correct 
        ? `CORRECT! You spotted the ${scenario.isPhish ? 'phishing trap' : 'safe email'}!`
        : `WRONG! That was a ${scenario.isPhish ? 'phishing trap' : 'safe email'}!`
    });
  }, [scenario]);

  const handleNext = useCallback(() => {
    if (round >= maxRounds) { 
      const multiplier = difficulty === 'Easy' ? 100 : difficulty === 'Medium' ? 200 : 400;
      onComplete(totalCorrect * multiplier); 
    } else { 
      setRound(prev => prev + 1); 
      loadScenario(); 
    }
  }, [round, maxRounds, difficulty, totalCorrect, onComplete, loadScenario]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn mb-10">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-4">
          <Mail className="text-indigo-500 w-8 h-8" /> Mail Guard {round}/{maxRounds}
        </h2>
        <div className="flex items-center gap-4">
          <Badge text={difficulty} type={difficulty === 'Easy' ? 'success' : difficulty === 'Medium' ? 'warning' : 'error'} />
          <button onClick={onExit} className="bg-rose-500 text-white px-6 py-2 rounded-2xl border-b-4 border-rose-700 btn-cartoon font-black uppercase text-xs">Abort</button>
        </div>
      </div>

      <div className="relative min-h-[400px]">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <MailGuardLoader />
          </div>
        ) : (
          scenario && (
            <>
              <EmailDisplay 
                scenario={scenario} 
                onDecision={handleDecision} 
                feedback={feedback} 
              />
              {feedback && (
                <div className="mt-8 flex justify-center animate-bounceIn">
                  <button 
                    onClick={handleNext}
                    className="bg-indigo-600 text-white px-12 py-6 rounded-[2rem] font-black uppercase tracking-widest btn-cartoon shadow-[0_8px_0_#312e81] text-xl flex items-center gap-4"
                  >
                    {round >= maxRounds ? 'Claim Reward' : 'Next Message'} <ArrowRight className="w-8 h-8" />
                  </button>
                </div>
              )}
            </>
          )
        )}
      </div>
    </div>
  );
};

export default PhishingMission;
