import { Expense, CategorySummary, Category } from '../types/expense';
import { CATEGORY_COLORS } from '../constants/categories';

export function getTotalAmount(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getCategorySummaries(expenses: Expense[]): CategorySummary[] {
  const total = getTotalAmount(expenses);
  const map: Partial<Record<Category, { total: number; count: number }>> = {};

  for (const expense of expenses) {
    if (!map[expense.category]) {
      map[expense.category] = { total: 0, count: 0 };
    }
    map[expense.category]!.total += expense.amount;
    map[expense.category]!.count += 1;
  }

  return Object.entries(map)
    .map(([cat, data]) => ({
      category: cat as Category,
      total: data!.total,
      count: data!.count,
      percentage: total > 0 ? (data!.total / total) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export function getPieChartData(summaries: CategorySummary[]) {
  return summaries.map((s) => ({
    name: s.category,
    amount: s.total,
    color: CATEGORY_COLORS[s.category],
    legendFontColor: '#64748B',
    legendFontSize: 12,
  }));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function sortExpensesByDate(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return dateB - dateA;
  });
}
