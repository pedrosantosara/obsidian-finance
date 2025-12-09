
import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { FinancialItem } from '../types';
import { FinancialIcon } from './FinancialIcon';

interface ExpenseCardProps {
  item: FinancialItem;
  onEdit: (item: FinancialItem) => void;
  onDelete: (id: string) => void;
}

const ExpenseCard: React.FC<ExpenseCardProps> = ({ item, onEdit, onDelete }) => {
  const isExpense = item.type === 'expense';

  return (
    <div className="group relative w-full cursor-default perspective-1000">
      <div className="relative overflow-hidden bg-white/5 rounded-xl border border-white/10 p-4 transition-all hover:bg-white/10">
        
        {/* Accent Line */}
        <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: item.color }}></div>

        <div className="flex justify-between items-start mb-3 pl-3">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-black/40 border border-white/5`}>
              <FinancialIcon name={item.name} category={item.category} color={item.color} size={16} />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm truncate max-w-[120px]">{item.name}</h4>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">{item.category}</div>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => onEdit(item)} className="p-1.5 text-slate-400 hover:text-neon-cyan hover:bg-white/10 rounded">
              <Edit2 size={12} />
            </button>
            <button onClick={() => onDelete(item.id)} className="p-1.5 text-slate-400 hover:text-neon-pink hover:bg-white/10 rounded">
              <Trash2 size={12} />
            </button>
          </div>
        </div>

        <div className="flex justify-between items-end pl-3">
          <div className="flex flex-col">
            {item.frequency === 'installments' && item.installments ? (
              <div className="text-[10px] text-slate-400 mb-1">
                Parcela: {item.installments.current} / {item.installments.total}
              </div>
            ) : (
              <div className="text-[10px] text-slate-400 mb-1 capitalize">
                {item.frequency === 'monthly' ? 'Mensal' : item.frequency === 'one-time' ? 'Única' : item.frequency}
              </div>
            )}
            
            {/* Progress Bar for Installments */}
            {item.frequency === 'installments' && item.installments && (
              <div className="w-24 h-1 bg-black/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white/50" 
                  style={{ width: `${(item.installments.current / item.installments.total) * 100}%`, backgroundColor: item.color }}
                ></div>
              </div>
            )}
          </div>

          <div className={`text-lg font-mono font-bold ${isExpense ? 'text-white' : 'text-neon-green'}`}>
             {isExpense ? '-' : '+'}R${item.amount.toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseCard;
