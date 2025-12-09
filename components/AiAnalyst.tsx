import React, { useState } from 'react';
import { BrainCircuit, RefreshCw, Sparkles } from 'lucide-react';
import { FinancialItem, AiInsight } from '../types';
import { analyzeFinances } from '../services/geminiService';

interface AiAnalystProps {
  items: FinancialItem[];
  income: number;
  expense: number;
}

const AiAnalyst: React.FC<AiAnalystProps> = ({ items, income, expense }) => {
  const [insight, setInsight] = useState<AiInsight | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzeFinances(items, income, expense);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="relative group h-full">
      <div className="relative h-full bg-glass backdrop-blur-xl border border-glass-border rounded-2xl p-6 flex flex-col">
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-neon-purple/10 rounded-lg border border-neon-purple/30">
              <BrainCircuit className="w-6 h-6 text-neon-purple" />
            </div>
            <h2 className="text-lg font-bold tracking-wider text-white">AI <span className="text-xs font-normal text-slate-400 ml-2">ANALYST</span></h2>
          </div>
          <button 
            onClick={handleAnalyze}
            disabled={loading}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 text-slate-400 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-center min-h-[120px]">
          {!insight && !loading && (
            <div className="text-center text-slate-500 py-4">
              <Sparkles className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Sincronize a telemetria para otimização estratégica.</p>
              <button 
                onClick={handleAnalyze}
                className="mt-4 px-6 py-2 bg-neon-purple/20 hover:bg-neon-purple/30 border border-neon-purple/50 text-neon-purple rounded-full text-xs font-bold tracking-widest transition-all hover:shadow-[0_0_20px_rgba(188,19,254,0.4)]"
              >
                EXECUTAR DIAGNÓSTICO
              </button>
            </div>
          )}

          {loading && (
            <div className="space-y-4 py-4 animate-pulse">
              <div className="h-4 bg-slate-800 rounded w-3/4 mx-auto"></div>
              <div className="h-3 bg-slate-800/50 rounded w-full"></div>
              <div className="h-3 bg-slate-800/50 rounded w-5/6 mx-auto"></div>
            </div>
          )}

          {insight && !loading && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold mb-3 border tracking-wider ${
                insight.sentiment === 'positive' ? 'bg-neon-green/10 border-neon-green/30 text-neon-green' :
                insight.sentiment === 'negative' ? 'bg-neon-pink/10 border-neon-pink/30 text-neon-pink' :
                'bg-slate-700/30 border-slate-600 text-slate-300'
              }`}>
                PERSPECTIVA {insight.sentiment === 'positive' ? 'POSITIVA' : insight.sentiment === 'negative' ? 'NEGATIVA' : 'NEUTRA'}
              </div>
              <h3 className="text-lg font-bold text-white mb-2 neon-text-glow leading-tight">
                {insight.title}
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed font-mono">
                {insight.content}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiAnalyst;