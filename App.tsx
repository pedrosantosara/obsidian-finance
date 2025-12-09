
import React, { useState, useMemo, useEffect } from 'react';
import { Plus, X, Wallet, TrendingUp, Calendar, Settings, BarChart3, Zap, PiggyBank } from 'lucide-react';
import Sidebar from './components/Sidebar';
import FinanceChart from './components/CryptoChart';
import ExpenseCard from './components/AssetRow';
import GoalVault from './components/GoalVault';
import TransactionList from './components/TransactionList';
import CategoryChart from './components/CategoryChart';
import { FinancialIcon } from './components/FinancialIcon';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, SUBSCRIPTION_PRESETS } from './constants';
import { FinancialItem, MonthlyForecast, Goal } from './types';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction, getGoals, createGoal, updateGoal } from './services/api';
import Toast from './components/Toast';
import ConfirmDialog from './components/ConfirmDialog';

function App() {
  const [transactions, setTransactions] = useState<FinancialItem[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  
  // UI State
  const [showItemModal, setShowItemModal] = useState(false);
  const [forecastMonths, setForecastMonths] = useState(6);
  const [startMonth, setStartMonth] = useState(new Date().getMonth());
  const START_MONTH_KEY = 'obsidian_start_month';
  const FORECAST_MONTHS_KEY = 'obsidian_forecast_months';
  
  // Editing State
  const [editingItem, setEditingItem] = useState<Partial<FinancialItem> | null>(null);

  // Deposit to Goal State
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [depositValue, setDepositValue] = useState('');
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'info' });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmDescription, setConfirmDescription] = useState('');
  const confirmActionRef = React.useRef<() => void>(() => {});

  // Default Item Template
  const defaultItem: Partial<FinancialItem> = {
    type: 'expense',
    frequency: 'monthly',
    color: '#FF003C',
    category: 'Outros',
    isVariable: false
  };

  // Derived Totals
  const { totalIncome, totalExpense, balance } = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0);
    
    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);

    return { totalIncome: income, totalExpense: expense, balance: income - expense };
  }, [transactions]);

  // Forecasting Logic
  const forecastData: MonthlyForecast[] = useMemo(() => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const currentMonthIndex = startMonth;
    const data: MonthlyForecast[] = [];
    let rollingBalance = 0;

    for (let i = 0; i < forecastMonths; i++) {
      const date = new Date();
      date.setMonth(currentMonthIndex + i);
      const monthName = months[date.getMonth()] + ` '${date.getFullYear().toString().slice(2)}`;
      
      let mIncome = 0;
      let mFixed = 0;
      let mInstallments = 0;

      transactions.forEach(t => {
        if (t.type === 'income') {
          if (t.frequency === 'monthly') {
            let amt = t.amount;
            if (t.category === 'Salário' && t.raisePercent && i >= 1) {
              amt = t.amount * (1 + (t.raisePercent / 100));
            }
            mIncome += amt;
          }
          if (t.frequency === 'one-time' && i === 0) mIncome += t.amount;
        } else {
          if (t.frequency === 'monthly') mFixed += t.amount;
          if (t.frequency === 'installments' && t.installments) {
            const remaining = t.installments.total - t.installments.current;
            if (i <= remaining) {
              mInstallments += t.amount;
            }
          }
           if (t.frequency === 'one-time' && i === 0) mFixed += t.amount;
        }
      });

      const totalExp = mFixed + mInstallments;
      const monthlyLeftover = mIncome - totalExp;
      rollingBalance += monthlyLeftover;

      let mOwed = 0;
      transactions.forEach(t => {
        if (t.type === 'expense' && t.frequency === 'installments' && t.installments) {
          const rem = Math.max(0, t.installments.total - t.installments.current - i);
          mOwed += t.amount * rem;
        }
      });

      data.push({
        month: monthName,
        income: mIncome,
        fixedExpenses: mFixed,
        installmentExpenses: mInstallments,
        totalExpenses: totalExp,
        balance: monthlyLeftover,
        savingsRate: mIncome > 0 ? ((mIncome - totalExp) / mIncome) * 100 : 0,
        accumulatedWealth: rollingBalance,
        owedRemaining: mOwed
      });
    }
    return data;
  }, [transactions, forecastMonths, startMonth]);

  const subscriptions = transactions.filter(t => t.category === 'Assinaturas');

  const totalOwing = useMemo(() => {
    return transactions
      .filter(t => t.type === 'expense' && t.frequency === 'installments' && t.installments)
      .reduce((acc, t) => acc + (t.amount * Math.max(0, (t.installments!.total - t.installments!.current))), 0);
  }, [transactions]);
  const LS_TX = 'obsidian_transactions';
  const LS_GO = 'obsidian_goals';

  const handleExport = () => {
    const payload = { transactions, goals, settings: { startMonth, forecastMonths }, version: 1, createdAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    const name = `obsidian-finance-backup-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = () => {
      const f = input.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = String(reader.result || '');
          const data = JSON.parse(text);
          const tx: FinancialItem[] = Array.isArray(data.transactions) ? data.transactions : [];
          const gs: Goal[] = Array.isArray(data.goals) ? data.goals : [];
          const st: any = data.settings || {};
          localStorage.setItem(LS_TX, JSON.stringify(tx));
          localStorage.setItem(LS_GO, JSON.stringify(gs));
          if (typeof st.startMonth === 'number') {
            localStorage.setItem(START_MONTH_KEY, String(st.startMonth));
            setStartMonth(st.startMonth);
          }
          if (typeof st.forecastMonths === 'number') {
            localStorage.setItem(FORECAST_MONTHS_KEY, String(st.forecastMonths));
            setForecastMonths(st.forecastMonths);
          }
          setTransactions(tx);
          setGoals(gs);
          setToast({ show: true, message: 'Dados importados', type: 'success' });
        } catch {
          window.alert('Arquivo inválido');
        }
      };
      reader.readAsText(f);
    };
    input.click();
  };

  const handleResetAll = () => {
    setConfirmTitle('Resetar dados?');
    setConfirmDescription('Todos os dados locais serão apagados.');
    confirmActionRef.current = () => {
      localStorage.setItem(LS_TX, JSON.stringify([]));
      localStorage.setItem(LS_GO, JSON.stringify([]));
      setTransactions([]);
      setGoals([]);
      setToast({ show: true, message: 'Dados resetados', type: 'success' });
    };
    setConfirmOpen(true);
  };

  // --- Handlers ---

  const openAddModal = () => {
    setEditingItem(defaultItem);
    setShowItemModal(true);
  };

  const openEditModal = (item: FinancialItem) => {
    setEditingItem({ ...item });
    setShowItemModal(true);
  };

  const handleDeleteItem = async (id: string) => {
    setConfirmTitle('Excluir registro?');
    setConfirmDescription('Esta ação não pode ser desfeita.');
    confirmActionRef.current = async () => {
      await deleteTransaction(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      setToast({ show: true, message: 'Registro excluído', type: 'success' });
    };
    setConfirmOpen(true);
  };

  const handleSaveItem = async () => {
    if (!editingItem?.name || !editingItem?.amount) return;
    
    const itemToSave = {
      ...editingItem,
      amount: Number(editingItem.amount),
      installments: editingItem.frequency === 'installments' 
        ? { 
            current: editingItem.installments?.current || 1, 
            total: Number(editingItem.installments?.total || 12) 
          } 
        : undefined,
      raisePercent: editingItem.raisePercent !== undefined ? Number(editingItem.raisePercent) : undefined,
    } as FinancialItem;

    if (!itemToSave.color) {
      itemToSave.color = itemToSave.type === 'income' ? '#0AFF64' : '#FF003C';
      if (itemToSave.category === 'Freelance') itemToSave.color = '#00F0FF';
    }

    if (itemToSave.id) {
      const updated = await updateTransaction(itemToSave.id, itemToSave);
      setTransactions(prev => prev.map(t => t.id === itemToSave.id ? updated : t));
      setToast({ show: true, message: 'Registro atualizado', type: 'success' });
    } else {
      itemToSave.date = itemToSave.date ?? new Date().toISOString();
      const created = await createTransaction(itemToSave);
      setTransactions(prev => [...prev, created]);
      setToast({ show: true, message: 'Registro criado', type: 'success' });
    }
    setShowItemModal(false);
  };

  const handleAddGoal = async () => {
    const newGoal: Goal = {
      id: '',
      name: 'Nova Meta',
      targetAmount: 1000,
      currentAmount: 0,
      color: '#BC13FE',
      icon: 'Star'
    };
    const created = await createGoal(newGoal);
    setGoals([...goals, created]);
  };

  const handleDepositToGoal = async () => {
    if (!selectedGoal || !depositValue) return;
    const value = Number(depositValue);
    if (isNaN(value) || value <= 0) return;

    const updated = { ...selectedGoal, currentAmount: selectedGoal.currentAmount + value } as Goal;
    await updateGoal(updated.id, updated);
    setGoals(prev => prev.map(g => g.id === updated.id ? updated : g));

    setSelectedGoal(null);
    setDepositValue('');
  };

  const applyPreset = (preset: any) => {
    setEditingItem({
        ...editingItem,
        name: preset.name,
        amount: preset.amount,
        color: preset.color,
        category: 'Assinaturas',
        type: 'expense',
        frequency: 'monthly'
    });
  };

  const savingsPercent = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : '0';

  useEffect(() => {
    const load = async () => {
      const tx = await getTransactions();
      setTransactions(tx);
      const gs = await getGoals();
      setGoals(gs);
    };
    load();
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem(START_MONTH_KEY);
    if (raw !== null) {
      const v = Number(raw);
      if (!Number.isNaN(v) && v >= 0 && v <= 11) setStartMonth(v);
    }
    const fh = localStorage.getItem(FORECAST_MONTHS_KEY);
    if (fh !== null) {
      const v = Number(fh);
      if (!Number.isNaN(v) && (v === 6 || v === 12 || v === 24)) setForecastMonths(v);
    }
  }, []);

  return (
    <div className="min-h-screen bg-obsidian text-slate-300 font-sans selection:bg-neon-cyan/30 selection:text-white overflow-hidden">
      <Sidebar />
      <Toast show={toast.show} message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, show: false })} />
      <ConfirmDialog open={confirmOpen} title={confirmTitle} description={confirmDescription} onConfirm={() => { setConfirmOpen(false); confirmActionRef.current(); }} onCancel={() => setConfirmOpen(false)} />

      <div className="pl-20 lg:pl-64 min-h-screen flex flex-col relative">
        
        {/* Header */}
        <header className="h-20 border-b border-white/5 bg-obsidian/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-8">
          <h1 className="text-xl font-bold text-white tracking-wider hidden md:block">OBSIDIAN <span className="text-neon-cyan">FINANCE</span></h1>
          
          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center bg-white/5 rounded-lg p-1 border border-white/5">
              {[6, 12, 24].map(m => (
                <button
                  key={m}
                  onClick={() => { setForecastMonths(m); localStorage.setItem(FORECAST_MONTHS_KEY, String(m)); }}
                  className={`px-3 py-1 text-xs font-mono rounded transition-all ${forecastMonths === m ? 'bg-neon-purple/20 text-neon-purple' : 'text-slate-500 hover:text-white'}`}
                >
                  {m}M
                </button>
              ))}
            </div>
            <div className="hidden lg:flex items-center bg-white/5 rounded-lg p-1 border border-white/5">
              <select
                value={startMonth}
                onChange={(e) => { const v = Number(e.target.value); setStartMonth(v); localStorage.setItem(START_MONTH_KEY, String(v)); }}
                className="bg-transparent text-xs text-slate-300 px-2 py-1 outline-none"
              >
                {[0,1,2,3,4,5,6,7,8,9,10,11].map(m => (
                  <option key={m} value={m} className="bg-slate-900">{['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'][m]}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={openAddModal}
              className="flex items-center gap-2 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 px-4 py-2 rounded-lg transition-all"
            >
              <Plus size={16} />
              <span className="text-sm font-bold">ADICIONAR</span>
            </button>
            <button 
              onClick={handleExport}
              className="hidden md:flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-2 rounded-lg transition-all"
            >
              <span className="text-sm font-bold">EXPORTAR</span>
            </button>
            <button 
              onClick={handleImportClick}
              className="hidden md:flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-2 rounded-lg transition-all"
            >
              <span className="text-sm font-bold">IMPORTAR</span>
            </button>
            <button 
              onClick={handleResetAll}
              className="hidden md:flex items-center gap-2 bg-neon-pink/20 hover:bg-neon-pink/30 text-neon-pink border border-neon-pink/50 px-4 py-2 rounded-lg transition-all"
            >
              <span className="text-sm font-bold">RESETAR</span>
            </button>
            <div className="w-8 h-8 rounded-full border border-white/10">
              <div className="w-full h-full rounded-full bg-white/5 flex items-center justify-center text-xs font-bold text-white">
                JS
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard */}
        <main className="flex-1 p-8 overflow-y-auto custom-scrollbar pb-24">
          
          {/* KPI Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
             {/* Balance */}
            <div className="col-span-2 relative group overflow-hidden bg-glass border border-glass-border rounded-2xl p-8">
               <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                 <Wallet className="w-32 h-32 text-white" />
               </div>
               <h2 className="text-slate-400 text-sm font-medium tracking-wider mb-2">SALDO DISPONÍVEL</h2>
               <div className="flex items-end gap-4">
                  <h1 className={`text-5xl font-bold tracking-tight ${balance >= 0 ? 'text-white' : 'text-neon-pink'}`}>
                    R${balance.toLocaleString()}
                  </h1>
                  <div className="flex items-center gap-1 mb-2 bg-neon-green/10 px-2 py-1 rounded border border-neon-green/20">
                    <TrendingUp className="w-4 h-4 text-neon-green" />
                    <span className="text-neon-green font-bold text-sm">{savingsPercent}%</span>
                  </div>
                  <div className="flex items-center gap-1 mb-2 bg-neon-pink/10 px-2 py-1 rounded border border-neon-pink/20">
                    <span className="text-neon-pink font-bold text-xs">DEVENDO:</span>
                    <span className="text-neon-pink font-bold text-sm">R${totalOwing.toLocaleString()}</span>
                  </div>
               </div>
            </div>

            {/* Subscriptions Widget - New */}
            <div className="col-span-2 bg-glass border border-glass-border rounded-2xl p-6 flex flex-col">
               <div className="flex justify-between items-center mb-4">
                   <span className="text-xs text-slate-500 uppercase tracking-widest">HUB DE ASSINATURAS</span>
                   <span className="text-xs font-bold text-white bg-white/10 px-2 py-1 rounded">
                       R${subscriptions.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}/mês
                   </span>
               </div>
               <div className="flex-1 flex items-center gap-4 overflow-x-auto custom-scrollbar pb-2">
                  {subscriptions.length > 0 ? subscriptions.map(sub => (
                      <div key={sub.id} className="group relative flex-shrink-0 w-24 p-3 bg-black/40 border border-white/5 rounded-xl flex flex-col items-center gap-2 hover:border-white/20 transition-colors">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteItem(sub.id); }}
                            className="absolute top-1 right-1 p-1 rounded bg-black/60 text-slate-500 hover:text-neon-pink hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all z-10"
                            title="Remover Assinatura"
                          >
                            <X size={10} />
                          </button>
                          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: sub.color + '20' }}>
                              <FinancialIcon name={sub.name} category={sub.category} color={sub.color} size={16} />
                          </div>
                          <span className="text-[10px] text-white font-medium truncate w-full text-center">{sub.name}</span>
                          <span className="text-[10px] text-slate-500">R${sub.amount}</span>
                      </div>
                  )) : (
                      <div className="text-slate-500 text-xs w-full text-center">Nenhuma assinatura ativa.</div>
                  )}
                  <button onClick={() => { openAddModal(); setEditingItem(prev => ({...prev, category: 'Assinaturas'})); }} className="flex-shrink-0 w-10 h-24 border border-dashed border-white/10 rounded-xl flex items-center justify-center hover:border-neon-cyan/50 text-slate-600 hover:text-neon-cyan transition-colors">
                      <Plus size={16} />
                  </button>
               </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            
            {/* Left Column */}
            <div className="xl:col-span-2 flex flex-col gap-8">
              
              {/* Chart */}
              <div className="bg-glass border border-glass-border rounded-2xl p-6 backdrop-blur-sm min-h-[350px]">
              <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <BarChart3 className="text-neon-purple" /> PREVISÃO
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">HORIZONTE DE {forecastMonths} MESES</span>
                    <span className="text-xs font-bold text-white bg-white/10 px-2 py-1 rounded">SOBROU: R${(forecastData[0]?.balance || 0).toLocaleString()}</span>
                    <span className="text-xs font-bold text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-1 rounded">ACUMULADO: R${(forecastData[forecastData.length-1]?.accumulatedWealth || 0).toLocaleString()}</span>
                  </div>
              </div>
                <div className="h-[300px]">
                  <FinanceChart data={forecastData} />
                </div>
              </div>

              {/* Detailed Table */}
              <TransactionList 
                items={transactions} 
                onEdit={openEditModal} 
                onDelete={handleDeleteItem} 
              />
            </div>

            {/* Right Column */}
            <div className="xl:col-span-1 flex flex-col gap-6">
              
              {/* Category Chart */}
              <div className="bg-glass border border-glass-border rounded-2xl p-6 h-[300px]">
                 <CategoryChart transactions={transactions} />
              </div>

              {/* Goals */}
              <div className="bg-glass border border-glass-border rounded-2xl p-6 h-[300px]">
                <GoalVault 
                  goals={goals} 
                  onAddGoal={handleAddGoal} 
                  onDeposit={(g) => setSelectedGoal(g)}
                />
              </div>

              
            </div>
          </div>
        </main>

        {/* Add/Edit Modal */}
        {showItemModal && editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-obsidian border border-glass-border rounded-2xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  {editingItem.id ? <Settings className="text-neon-cyan" /> : <Plus className="text-neon-cyan" />} 
                  {editingItem.id ? 'EDITAR REGISTRO' : 'NOVO REGISTRO'}
                </h2>
                <button onClick={() => setShowItemModal(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
              </div>

              {/* Quick Subs Selector */}
              {!editingItem.id && (
                  <div className="mb-4">
                      <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 block">Adicionar Assinatura Rápida</label>
                      <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2">
                          {SUBSCRIPTION_PRESETS.map(sub => (
                              <button 
                                  key={sub.name}
                                  onClick={() => applyPreset(sub)}
                                  className="flex-shrink-0 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg flex items-center gap-2 transition-colors"
                              >
                                  <div className="w-5 h-5 flex items-center justify-center">
                                    <FinancialIcon name={sub.name} category="Assinaturas" color={sub.color} size={20} />
                                  </div>
                                  <span className="text-xs text-white font-medium">{sub.name}</span>
                              </button>
                          ))}
                      </div>
                  </div>
              )}

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 bg-white/5 p-1 rounded-xl">
                  <button 
                    onClick={() => setEditingItem({...editingItem, type: 'income'})}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${editingItem.type === 'income' ? 'bg-neon-green text-black' : 'text-slate-400'}`}
                  >
                    RECEITA
                  </button>
                  <button 
                    onClick={() => setEditingItem({...editingItem, type: 'expense'})}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${editingItem.type === 'expense' ? 'bg-neon-pink text-white' : 'text-slate-400'}`}
                  >
                    DESPESA
                  </button>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Descrição</label>
                  <input 
                    type="text" 
                    className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none transition-colors"
                    value={editingItem.name || ''}
                    onChange={e => setEditingItem({...editingItem, name: e.target.value})}
                    placeholder="Ex: Netflix, Salário..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Valor</label>
                    <input 
                      type="number" 
                      className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none font-mono"
                      value={editingItem.amount || ''}
                      onChange={e => setEditingItem({...editingItem, amount: Number(e.target.value)})}
                    />
                  </div>
                   <div>
                    <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Categoria</label>
                    <select 
                      className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                      onChange={e => setEditingItem({...editingItem, category: e.target.value})}
                      value={editingItem.category}
                    >
                      {(editingItem.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(c => (
                        <option key={c} value={c} className="bg-slate-900">{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                   <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Frequência</label>
                   <div className="flex gap-2">
                     <button 
                      onClick={() => setEditingItem({...editingItem, frequency: 'monthly'})}
                      className={`flex-1 py-2 text-[10px] uppercase border rounded-lg transition-all ${editingItem.frequency === 'monthly' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-slate-500 hover:bg-white/5'}`}
                     >
                       Mensal
                     </button>
                     <button 
                      onClick={() => setEditingItem({...editingItem, frequency: 'one-time'})}
                      className={`flex-1 py-2 text-[10px] uppercase border rounded-lg transition-all ${editingItem.frequency === 'one-time' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-slate-500 hover:bg-white/5'}`}
                     >
                       Única
                     </button>
                     <button 
                      onClick={() => setEditingItem({...editingItem, frequency: 'installments'})}
                      className={`flex-1 py-2 text-[10px] uppercase border rounded-lg transition-all ${editingItem.frequency === 'installments' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-slate-500 hover:bg-white/5'}`}
                     >
                       Parcelado
                     </button>
                   </div>
                </div>

                {editingItem.frequency === 'installments' && (
                  <div className="animate-in fade-in slide-in-from-top-2">
                    <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Total de Parcelas</label>
                    <input 
                      type="number" 
                      className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                      placeholder="Total months"
                      value={editingItem.installments?.total || 12}
                      onChange={e => setEditingItem({
                        ...editingItem, 
                        installments: { 
                          current: editingItem.installments?.current || 1, 
                          total: Number(e.target.value)
                        }
                      })}
                    />
                  </div>
                )}
                
                {editingItem.type === 'income' && (
                   <div className="flex items-center gap-2 mt-2">
                     <input 
                        type="checkbox" 
                        checked={editingItem.isVariable}
                        onChange={e => setEditingItem({...editingItem, isVariable: e.target.checked})}
                        className="rounded bg-black border-white/20"
                     />
                     <span className="text-xs text-slate-400">Valor Variável (Freelance/Extra)</span>
                   </div>
                )}

                {editingItem.type === 'income' && editingItem.frequency === 'monthly' && editingItem.category === 'Salário' && (
                  <div className="grid grid-cols-1 gap-2 mt-2">
                    <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Aumento (%) a partir do próximo mês</label>
                    <input
                      type="number"
                      className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none font-mono"
                      placeholder="0"
                      value={editingItem.raisePercent ?? ''}
                      onChange={e => setEditingItem({...editingItem, raisePercent: Number(e.target.value)})}
                    />
                  </div>
                )}

                <button 
                  onClick={handleSaveItem}
                  className="w-full py-3 mt-4 bg-neon-cyan hover:bg-neon-cyan/80 text-black rounded-lg font-bold transition-colors"
                >
                  {editingItem.id ? 'ATUALIZAR' : 'CONFIRMAR'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Deposit to Goal Modal */}
        {selectedGoal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                <div className="bg-obsidian border border-glass-border rounded-2xl p-6 w-full max-w-sm animate-in zoom-in duration-200">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                           <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                                <PiggyBank className="w-6 h-6 text-neon-cyan" />
                           </div>
                           <div>
                                <h3 className="text-lg font-bold text-white">Guardar Dinheiro</h3>
                                <p className="text-xs text-slate-500">Meta: {selectedGoal.name}</p>
                           </div>
                        </div>
                        <button onClick={() => setSelectedGoal(null)} className="text-slate-500 hover:text-white"><X size={18} /></button>
                    </div>
                    
                    <div className="mb-6">
                        <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-2">Valor do Depósito</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xl font-mono">R$</span>
                            <input 
                                type="number" 
                                autoFocus
                                className="w-full bg-black border border-white/10 rounded-lg py-4 pl-12 pr-4 text-2xl text-white font-mono focus:border-neon-cyan outline-none"
                                placeholder="0.00"
                                value={depositValue}
                                onChange={e => setDepositValue(e.target.value)}
                            />
                        </div>
                        <p className="text-[10px] text-slate-600 mt-2">
                            Saldo Atual: R${selectedGoal.currentAmount.toLocaleString()}
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button 
                            onClick={() => { setSelectedGoal(null); setDepositValue(''); }}
                            className="flex-1 py-3 rounded-lg border border-white/10 text-slate-400 hover:bg-white/5 transition-colors font-bold text-xs"
                        >
                            CANCELAR
                        </button>
                        <button 
                            onClick={handleDepositToGoal}
                            className="flex-1 py-3 rounded-lg bg-neon-cyan text-black hover:bg-neon-cyan/90 transition-colors font-bold text-xs"
                        >
                            CONFIRMAR
                        </button>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
}

export default App;
