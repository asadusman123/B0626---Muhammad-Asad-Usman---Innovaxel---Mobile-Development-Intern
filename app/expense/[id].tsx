import { useRouter, useLocalSearchParams } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { ExpenseForm } from '../../components/ExpenseForm';
import { useExpenses } from '../../context/ExpenseContext';
import { useTheme } from '../../context/ThemeContext';
import { Expense } from '../../types/expense';

export default function EditExpenseScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getExpenseById, updateExpense } = useExpenses();
  const { theme } = useTheme();

  const expense = getExpenseById(id);

  if (!expense) {
    return (
      <View style={[styles.notFound, { backgroundColor: theme.background }]}>
        <Text style={[styles.notFoundText, { color: theme.textSecondary }]}>
          Expense not found.
        </Text>
      </View>
    );
  }

  const handleSubmit = (data: Omit<Expense, 'id' | 'createdAt'>) => {
    updateExpense({ ...expense, ...data });
    router.back();
  };

  return (
    <ExpenseForm
      initialData={expense}
      onSubmit={handleSubmit}
      onCancel={() => router.back()}
      submitLabel="Save Changes"
    />
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    fontSize: 16,
  },
});
