import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
} from 'react';
import { Expense } from '../types/expense';
import { loadExpenses, saveExpenses } from '../utils/storage';

type Action =
  | { type: 'LOAD'; expenses: Expense[] }
  | { type: 'ADD'; expense: Expense }
  | { type: 'UPDATE'; expense: Expense }
  | { type: 'DELETE'; id: string };

interface State {
  expenses: Expense[];
  loaded: boolean;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'LOAD':
      return { expenses: action.expenses, loaded: true };
    case 'ADD':
      return { ...state, expenses: [action.expense, ...state.expenses] };
    case 'UPDATE':
      return {
        ...state,
        expenses: state.expenses.map((e) =>
          e.id === action.expense.id ? action.expense : e
        ),
      };
    case 'DELETE':
      return {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== action.id),
      };
    default:
      return state;
  }
}

interface ExpenseContextValue {
  expenses: Expense[];
  loaded: boolean;
  addExpense: (expense: Expense) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  getExpenseById: (id: string) => Expense | undefined;
}

const ExpenseContext = createContext<ExpenseContextValue | null>(null);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { expenses: [], loaded: false });

  useEffect(() => {
    loadExpenses().then((expenses) => dispatch({ type: 'LOAD', expenses }));
  }, []);

  useEffect(() => {
    if (state.loaded) {
      saveExpenses(state.expenses);
    }
  }, [state.expenses, state.loaded]);

  const addExpense = useCallback((expense: Expense) => {
    dispatch({ type: 'ADD', expense });
  }, []);

  const updateExpense = useCallback((expense: Expense) => {
    dispatch({ type: 'UPDATE', expense });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    dispatch({ type: 'DELETE', id });
  }, []);

  const getExpenseById = useCallback(
    (id: string) => state.expenses.find((e) => e.id === id),
    [state.expenses]
  );

  return (
    <ExpenseContext.Provider
      value={{
        expenses: state.expenses,
        loaded: state.loaded,
        addExpense,
        updateExpense,
        deleteExpense,
        getExpenseById,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpenseProvider');
  return ctx;
}
