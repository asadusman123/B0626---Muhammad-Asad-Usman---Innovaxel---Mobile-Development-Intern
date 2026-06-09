import { Category } from '../types/expense';

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Utilities',
  'Shopping',
  'Health',
  'Entertainment',
  'Education',
  'Other',
];

export const CATEGORY_ICONS: Record<Category, string> = {
  Food: 'restaurant',
  Transport: 'directions-car',
  Utilities: 'bolt',
  Shopping: 'shopping-bag',
  Health: 'favorite',
  Entertainment: 'movie',
  Education: 'school',
  Other: 'more-horiz',
};

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#FF6B6B',
  Transport: '#4ECDC4',
  Utilities: '#FFE66D',
  Shopping: '#A78BFA',
  Health: '#F97316',
  Entertainment: '#06B6D4',
  Education: '#10B981',
  Other: '#94A3B8',
};
