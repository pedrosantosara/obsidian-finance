
import React from 'react';
import { Target, Plane, Shield, Star, Car, Home, Plus } from 'lucide-react';
import { Goal } from '../types';

interface GoalVaultProps {
  goals: Goal[];
  onAddGoal: () => void;
  onDeposit: (goal: Goal) => void;
}

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'Plane': return Plane;
    case 'Shield': return Shield;
    case 'Car': return Car;
    case 'Home': return Home;
    default: return Star;
  }
};

const GoalVault: React.FC<GoalVaultProps> = ({ goals, onAddGoal, onDeposit }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
          <Target className="w-5 h-5 text-neon-pink" />
          METAS (COFRINHOS)
        </h3>
        <button onClick={onAddGoal} className="text-xs text-neon-cyan hover:text-white transition-colors">
          + NOVA META
        </button>
      </div>
      
      <div className="space-y-4 overflow-y-auto custom-scrollbar pr-2 flex-1">
        {goals.map((goal) => {
          const Icon = getIcon(goal.icon);
          const percentage = goal.targetAmount > 0 ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100) : 0;
          
          return (
            <div key={goal.id} className="group relative p-4 bg-glass border border-glass-border rounded-xl hover:bg-white/5 transition-all">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-black/40 border border-white/10">
                    <Icon size={18} style={{ color: goal.color }} />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-sm">{goal.name}</h4>
                    <div className="text-[10px] text-slate-500">Alvo: R${goal.targetAmount.toLocaleString()}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-neon-green font-mono font-bold flex items-center justify-end gap-2">
                     R${goal.currentAmount.toLocaleString()}
                     <button 
                        onClick={(e) => { e.stopPropagation(); onDeposit(goal); }}
                        className="p-1 rounded-full bg-white/5 hover:bg-neon-cyan/20 text-slate-400 hover:text-neon-cyan transition-all"
                        title="Adicionar dinheiro"
                     >
                        <Plus size={12} />
                     </button>
                  </div>
                  {goal.deadline && (
                     <div className="text-[9px] text-slate-600 mt-1">Vence em: {new Date(goal.deadline).toLocaleDateString('pt-BR')}</div>
                  )}
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="relative w-full h-2 bg-black/60 rounded-full overflow-hidden mt-2">
                <div 
                  className="absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out"
                  style={{ 
                    width: `${percentage}%`, 
                    backgroundColor: goal.color
                  }}
                ></div>
              </div>
              <div className="flex justify-end mt-1">
                <span className="text-[9px] font-mono text-slate-400">{percentage.toFixed(1)}%</span>
              </div>
            </div>
          );
        })}

        {goals.length === 0 && (
          <div className="text-center py-8 border border-dashed border-white/10 rounded-xl">
            <p className="text-slate-600 text-xs">Nenhuma meta ativa detectada.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoalVault;
