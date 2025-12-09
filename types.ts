
export type TransactionType = 'income' | 'expense';
export type Frequency = 'monthly' | 'one-time' | 'installments';

export interface FinancialItem {
  id: string;
  name: string;
  amount: number;
  type: TransactionType;
  category: string;
  frequency: Frequency;
  installments?: {
    current: number;
    total: number;
  };
  date?: string; // ISO Date string
  color: string;
  icon?: string;
  isVariable?: boolean; // For Freelance/Fluctuating income
  raisePercent?: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  color: string;
  icon: string;
}

export interface MonthlyForecast {
  month: string;
  income: number;
  fixedExpenses: number;
  installmentExpenses: number;
  totalExpenses: number;
  balance: number; // Income - Expenses
  savingsRate: number; // Percentage
  accumulatedWealth: number;
  owedRemaining: number;
}

export interface AiInsight {
  title: string;
  content: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  timestamp: number;
}
