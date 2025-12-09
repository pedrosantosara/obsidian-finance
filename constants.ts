
import { FinancialItem, Goal } from './types';

export const MOCK_TRANSACTIONS: FinancialItem[] = [
  {
    id: '1',
    name: 'Salário Tech Corp',
    amount: 8500,
    type: 'income',
    category: 'Salário',
    frequency: 'monthly',
    color: '#0AFF64',
    icon: 'Briefcase',
    isVariable: false
  },
  {
    id: '2',
    name: 'Freelance UI/UX',
    amount: 1200,
    type: 'income',
    category: 'Freelance',
    frequency: 'one-time',
    color: '#00F0FF',
    icon: 'Zap',
    isVariable: true
  },
  {
    id: '3',
    name: 'Aluguel Cobertura',
    amount: 2800,
    type: 'expense',
    category: 'Moradia',
    frequency: 'monthly',
    color: '#FF003C',
    icon: 'Home'
  },
  {
    id: '4',
    name: 'Financiamento Carro',
    amount: 1200,
    type: 'expense',
    category: 'Transporte',
    frequency: 'installments',
    installments: {
      current: 12,
      total: 48
    },
    color: '#BC13FE',
    icon: 'Car'
  },
  {
    id: '5',
    name: 'Spotify Premium',
    amount: 21.90,
    type: 'expense',
    category: 'Assinaturas',
    frequency: 'monthly',
    color: '#1DB954',
    icon: 'Music'
  },
  {
    id: '6',
    name: 'Upgrade Setup Gamer',
    amount: 450,
    type: 'expense',
    category: 'Compras',
    frequency: 'installments',
    installments: {
      current: 2,
      total: 10
    },
    color: '#E6007A',
    icon: 'Monitor'
  }
];

export const MOCK_GOALS: Goal[] = [
  {
    id: '1',
    name: 'Viagem Tóquio',
    targetAmount: 15000,
    currentAmount: 4500,
    deadline: '2025-12-01',
    color: '#00F0FF',
    icon: 'Plane'
  },
  {
    id: '2',
    name: 'Reserva de Emergência',
    targetAmount: 20000,
    currentAmount: 12000,
    color: '#0AFF64',
    icon: 'Shield'
  }
];

export const EXPENSE_CATEGORIES = [
  'Moradia', 'Transporte', 'Alimentação', 'Contas', 'Assinaturas', 'Compras', 'Saúde', 'Lazer', 'Educação', 'Dívidas'
];

export const INCOME_CATEGORIES = [
  'Salário', 'Freelance', 'Investimentos', 'Presentes', 'Negócios', 'Outros'
];

export const SUBSCRIPTION_PRESETS = [
  { name: 'Netflix', amount: 55.90, color: '#E50914', icon: 'Tv' },
  { name: 'Amazon Prime', amount: 19.90, color: '#00A8E1', icon: 'ShoppingBag' },
  { name: 'Spotify', amount: 21.90, color: '#1DB954', icon: 'Music' },
  { name: 'Disney+', amount: 33.90, color: '#113CCF', icon: 'Film' },
  { name: 'Youtube Premium', amount: 24.90, color: '#FF0000', icon: 'Play' },
  { name: 'Adobe Creative', amount: 124.00, color: '#FF0000', icon: 'PenTool' },
  { name: 'ChatGPT Plus', amount: 110.00, color: '#10A37F', icon: 'Bot' },
  { name: 'Xbox Game Pass', amount: 49.99, color: '#107C10', icon: 'Gamepad2' },
  { name: 'Apple One', amount: 34.90, color: '#000000', icon: 'Smartphone' },
  { name: 'iCloud+', amount: 10.90, color: '#000000', icon: 'Smartphone' },
  { name: 'Vivo Móvel', amount: 89.90, color: '#6D04DD', icon: 'Wifi' },
  { name: 'iFood', amount: 29.90, color: '#EA1D2C', icon: 'Coffee' }
];
