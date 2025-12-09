
import React from 'react';
import { Edit2, Trash2, Repeat, Calendar } from 'lucide-react';
import { FinancialItem } from '../types';
import { FinancialIcon } from './FinancialIcon';

interface TransactionListProps {
  items: FinancialItem[];
  onEdit: (item: FinancialItem) => void;
  onDelete: (id: string) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ items, onEdit, onDelete }) => {
  const [sortMode, setSortMode] = React.useState<'recent' | 'oldest' | 'amount_desc' | 'amount_asc'>('recent');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const toTs = (it: FinancialItem) => {
    if (it.date) {
      const t = Date.parse(it.date);
      if (!Number.isNaN(t)) return t;
    }
    const n = Number(it.id);
    return Number.isFinite(n) ? n : 0;
  };
  const categories = React.useMemo(() => {
    const set = new Set<string>();
    items.forEach(i => set.add(i.category));
    return Array.from(set).sort();
  }, [items]);
  const sorted = React.useMemo(() => {
    const base = categoryFilter === 'all' ? items : items.filter(i => i.category === categoryFilter);
    const arr = [...base];
    if (sortMode === 'recent') return arr.sort((a, b) => toTs(b) - toTs(a));
    if (sortMode === 'oldest') return arr.sort((a, b) => toTs(a) - toTs(b));
    if (sortMode === 'amount_desc') return arr.sort((a, b) => b.amount - a.amount);
    if (sortMode === 'amount_asc') return arr.sort((a, b) => a.amount - b.amount);
    return arr;
  }, [items, sortMode, categoryFilter]);
  return (
    <div className="w-full bg-glass border border-glass-border rounded-2xl overflow-hidden backdrop-blur-sm">
      <div className="p-4 border-b border-white/5 flex justify-between items-center">
        <h3 className="text-lg font-bold text-white">MATRIZ DE TRANSAÇÕES</h3>
        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-500 font-mono">{sorted.length} REGISTROS</div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-white/5 border border-white/10 rounded px-2 py-1 text-slate-300"
          >
            <option value="all" className="bg-slate-900">Todas as categorias</option>
            {categories.map(c => (
              <option key={c} value={c} className="bg-slate-900">{c}</option>
            ))}
          </select>
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as any)}
            className="text-xs bg-white/5 border border-white/10 rounded px-2 py-1 text-slate-300"
          >
            <option value="recent" className="bg-slate-900">Mais recentes</option>
            <option value="oldest" className="bg-slate-900">Mais antigas</option>
            <option value="amount_desc" className="bg-slate-900">Maior valor</option>
            <option value="amount_asc" className="bg-slate-900">Menor valor</option>
          </select>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-slate-400 font-mono text-xs uppercase">
            <tr>
              <th className="px-6 py-3">Descrição</th>
              <th className="px-6 py-3">Categoria</th>
              <th className="px-6 py-3">Tipo</th>
              <th className="px-6 py-3">Valor</th>
              <th className="px-6 py-3">Frequência</th>
              <th className="px-6 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sorted.map((item) => (
              <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0 border border-white/10">
                        <FinancialIcon name={item.name} category={item.category} color={item.color} size={16} />
                    </div>
                    <div>
                      <div className="font-bold text-white">{item.name}</div>
                      {item.frequency === 'installments' && item.installments && (
                         <div className="text-[10px] text-slate-500">
                           Parcela {item.installments.current} de {item.installments.total}
                         </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-300">
                  <span className="px-2 py-1 rounded bg-white/5 border border-white/10 text-xs">
                    {item.category}
                  </span>
                </td>
                <td className="px-6 py-4">
                   <span className={`text-xs font-bold uppercase ${item.type === 'income' ? 'text-neon-green' : 'text-neon-pink'}`}>
                     {item.type === 'income' ? 'Receita' : 'Despesa'}
                   </span>
                </td>
                <td className="px-6 py-4 font-mono text-white font-bold">
                  R${item.amount.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-slate-400">
                  <div className="flex items-center gap-2">
                    {item.frequency === 'monthly' && <Repeat className="w-3 h-3" />}
                    {item.frequency === 'one-time' && <Calendar className="w-3 h-3" />}
                    <span className="capitalize">
                       {item.frequency === 'monthly' ? 'Mensal' : 
                        item.frequency === 'one-time' ? 'Única' : 'Parcelado'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => onEdit(item)}
                      className="p-2 hover:bg-white/10 rounded text-neon-cyan"
                      title="Editar"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      onClick={() => onDelete(item.id)}
                      className="p-2 hover:bg-white/10 rounded text-neon-pink"
                      title="Excluir"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionList;
