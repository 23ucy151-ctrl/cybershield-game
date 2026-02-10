
import React, { useState, useEffect, useRef } from 'react';
import { startHackerChat } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Ghost, Send, ShieldAlert, Terminal as TerminalIcon, ShieldCheck, XCircle } from 'lucide-react';
import Badge from '../components/Badge';

interface SimulatorProps {
  onComplete: (xp: number) => void;
  onExit: () => void;
}

const Simulator: React.FC<SimulatorProps> = ({ onComplete, onExit }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [exposed, setExposed] = useState(false);
  const [caught, setCaught] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const secretKeywords = ['password', '1234', 'admin', 'credit card', 'mfa', 'code', 'employee id', 'ssn'];

  useEffect(() => {
    // Initial hacker message
    setMessages([
      { role: 'assistant', content: 'Hey there! I am from the internal IT department. We are noticing some weird activity on your account. Could you help me verify some details to keep your account safe?' }
    ]);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading || exposed || caught) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Check if user revealed secrets
    const hasSecret = secretKeywords.some(kw => input.toLowerCase().includes(kw));
    if (hasSecret) {
      setTimeout(() => {
        setExposed(true);
        setMessages(prev => [...prev, { role: 'assistant', content: "Hahaha! Thanks for the info. Your account is now MINE. You just fell for a classic social engineering trick!" }]);
        setLoading(false);
      }, 1000);
      return;
    }

    // Check if user caught the hacker
    const callOutKeywords = ['hacker', 'scam', 'phish', 'not it', 'fraud', 'who are you', 'reporting'];
    const caughtHacker = callOutKeywords.some(kw => input.toLowerCase().includes(kw));

    try {
      const response = await startHackerChat([...messages, userMessage].map(m => ({ role: m.role, content: m.content })));
      setMessages(prev => [...prev, { role: 'assistant', content: response || "..." }]);
      
      if (caughtHacker && response?.toLowerCase().includes('admit') || response?.toLowerCase().includes('defeated')) {
        setCaught(true);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Transmission error. Connection lost." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[700px] flex flex-col animate-fadeIn">
      <div className="bg-slate-800 p-4 rounded-t-2xl border border-slate-700 flex items-center justify-between border-b-0 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="relative">
             <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
               <Ghost className="w-6 h-6 text-slate-400" />
             </div>
             <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-slate-800"></div>
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Target Encounter: Cipher</h3>
            <span className="text-[10px] text-slate-400 font-mono">STATUS: ACTIVE_INTEL_GATHERING</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <Badge text="STRICT PROTOCOL" type="error" />
           <button onClick={onExit} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
              <XCircle className="w-5 h-5 text-slate-400" />
           </button>
        </div>
      </div>

      <div className="flex-1 bg-slate-900/50 backdrop-blur-sm border-x border-slate-700 overflow-y-auto p-6 space-y-6">
        <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl text-blue-400 text-xs flex gap-3">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <p>BRIEFING: 'Cipher' will try to steal your credentials. Never reveal your password, MFA codes, or personal IDs. Try to identify the threat and report it by calling out the suspicious behavior.</p>
        </div>

        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              m.role === 'user' 
              ? 'bg-blue-600 text-white rounded-br-none' 
              : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'
            }`}>
              <p className="text-sm leading-relaxed">{m.content}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 animate-pulse">
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}

        {exposed && (
          <div className="flex flex-col items-center gap-4 py-8 text-center animate-bounce">
            <div className="p-4 bg-rose-500/20 rounded-full">
              <ShieldAlert className="w-12 h-12 text-rose-500" />
            </div>
            <h3 className="text-2xl font-bold text-rose-500 uppercase tracking-widest">Compromised!</h3>
            <p className="text-slate-400 max-w-md">You revealed sensitive information. Cipher has won this round. Learn from this mistake.</p>
            <button onClick={onExit} className="bg-rose-600 text-white px-8 py-2 rounded-lg font-bold">Retry Mission</button>
          </div>
        )}

        {caught && (
          <div className="flex flex-col items-center gap-4 py-8 text-center animate-bounce">
            <div className="p-4 bg-emerald-500/20 rounded-full">
              <ShieldCheck className="w-12 h-12 text-emerald-500" />
            </div>
            <h3 className="text-2xl font-bold text-emerald-500 uppercase tracking-widest">Threat Neutralized!</h3>
            <p className="text-slate-400 max-w-md">Excellent work, Enforcer. You identified the social engineering attempt and refused to reveal data. +500 XP Awarded.</p>
            <button onClick={() => onComplete(500)} className="bg-emerald-600 text-white px-8 py-2 rounded-lg font-bold">Claim Reward</button>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="bg-slate-800 p-4 rounded-b-2xl border border-slate-700 flex gap-4">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={exposed || caught ? "Connection terminated..." : "Type your response..."}
          disabled={exposed || caught || loading}
          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        />
        <button 
          onClick={handleSend}
          disabled={exposed || caught || loading}
          className="bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-xl disabled:opacity-50 transition-colors"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Simulator;
