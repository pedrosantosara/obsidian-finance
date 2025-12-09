import { FinancialItem, Goal } from '../types';
import { MOCK_TRANSACTIONS, MOCK_GOALS } from '../constants';

const API_BASE: string = (import.meta as any).env?.VITE_API_BASE || (import.meta as any).env?.VITE_API_BASE || 'http://localhost:8080/api';

const LS_TX = 'obsidian_transactions';
const LS_GO = 'obsidian_goals';

async function safeFetch(url: string, options?: RequestInit): Promise<Response | null> {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } catch {
    return null;
  }
}

function lsRead<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {}
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

function lsWrite<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export async function getTransactions(): Promise<FinancialItem[]> {
  const r = await safeFetch(`${API_BASE}/transactions`);
  if (r) return r.json();
  return lsRead<FinancialItem[]>(LS_TX, MOCK_TRANSACTIONS);
}

export async function createTransaction(item: FinancialItem): Promise<FinancialItem> {
  const r = await safeFetch(`${API_BASE}/transactions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) });
  if (r) return r.json();
  const list = lsRead<FinancialItem[]>(LS_TX, MOCK_TRANSACTIONS);
  const obj = { ...item, id: item.id || Date.now().toString() };
  lsWrite<FinancialItem[]>(LS_TX, [...list, obj]);
  return obj;
}

export async function updateTransaction(id: string, item: FinancialItem): Promise<FinancialItem> {
  const r = await safeFetch(`${API_BASE}/transactions/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) });
  if (r) return r.json();
  const list = lsRead<FinancialItem[]>(LS_TX, MOCK_TRANSACTIONS);
  const next = list.map(t => (t.id === id ? item : t));
  lsWrite<FinancialItem[]>(LS_TX, next);
  return item;
}

export async function deleteTransaction(id: string): Promise<void> {
  const r = await safeFetch(`${API_BASE}/transactions/${id}`, { method: 'DELETE' });
  if (r) return;
  const list = lsRead<FinancialItem[]>(LS_TX, MOCK_TRANSACTIONS);
  lsWrite<FinancialItem[]>(LS_TX, list.filter(t => t.id !== id));
}

export async function getGoals(): Promise<Goal[]> {
  const r = await safeFetch(`${API_BASE}/goals`);
  if (r) return r.json();
  return lsRead<Goal[]>(LS_GO, MOCK_GOALS);
}

export async function createGoal(goal: Goal): Promise<Goal> {
  const r = await safeFetch(`${API_BASE}/goals`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(goal) });
  if (r) return r.json();
  const list = lsRead<Goal[]>(LS_GO, MOCK_GOALS);
  const obj = { ...goal, id: goal.id || Date.now().toString() };
  lsWrite<Goal[]>(LS_GO, [...list, obj]);
  return obj;
}

export async function updateGoal(id: string, goal: Goal): Promise<Goal> {
  const r = await safeFetch(`${API_BASE}/goals/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(goal) });
  if (r) return r.json();
  const list = lsRead<Goal[]>(LS_GO, MOCK_GOALS);
  const next = list.map(g => (g.id === id ? goal : g));
  lsWrite<Goal[]>(LS_GO, next);
  return goal;
}

export async function deleteGoal(id: string): Promise<void> {
  const r = await safeFetch(`${API_BASE}/goals/${id}`, { method: 'DELETE' });
  if (r) return;
  const list = lsRead<Goal[]>(LS_GO, MOCK_GOALS);
  lsWrite<Goal[]>(LS_GO, list.filter(g => g.id !== id));
}