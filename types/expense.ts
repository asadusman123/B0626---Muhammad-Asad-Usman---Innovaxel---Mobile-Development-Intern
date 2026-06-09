export type Category =
  | 'Food'
  | 'Transport'
  | 'Utilities'
  | 'Shopping'
  | 'Health'
  | 'Entertainment'
  | 'Education'
  | 'Other';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: Category;
  date: string; // ISO date string YYYY-MM-DD
  notes?: string;
  createdAt: number; // timestamp for sorting
}

export interface CategorySummary {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}
