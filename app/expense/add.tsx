import { useRouter } from 'expo-router';
import { ExpenseForm } from '../../components/ExpenseForm';
import { useExpenses } from '../../context/ExpenseContext';
import { Expense } from '../../types/expense';

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function AddExpenseScreen() {
  const router = useRouter();
  const { addExpense } = useExpenses();

  const handleSubmit = (data: Omit<Expense, 'id' | 'createdAt'>) => {
    addExpense({ ...data, id: generateId(), createdAt: Date.now() });
    router.back();
  };

  return (
    <ExpenseForm
      onSubmit={handleSubmit}
      onCancel={() => router.back()}
      submitLabel="Add Expense"
    />
  );
}
