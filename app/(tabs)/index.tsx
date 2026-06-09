import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { Expense } from '../../types/expense';
import { useExpenses } from '../../context/ExpenseContext';
import { useTheme } from '../../context/ThemeContext';
import { ExpenseCard } from '../../components/ExpenseCard';
import { EmptyState } from '../../components/EmptyState';
import { sortExpensesByDate, getTotalAmount, formatCurrency } from '../../utils/calculations';

function getDateLabel(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    if (isToday(d)) return 'Today';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'MMMM d, yyyy');
  } catch {
    return dateStr;
  }
}

type ListItem =
  | { type: 'header'; date: string; label: string }
  | { type: 'expense'; expense: Expense };

function buildListData(expenses: Expense[]): ListItem[] {
  const sorted = sortExpensesByDate(expenses);
  const items: ListItem[] = [];
  let lastDate = '';
  for (const expense of sorted) {
    if (expense.date !== lastDate) {
      lastDate = expense.date;
      items.push({ type: 'header', date: expense.date, label: getDateLabel(expense.date) });
    }
    items.push({ type: 'expense', expense });
  }
  return items;
}

export default function ExpensesScreen() {
  const router = useRouter();
  const { expenses, deleteExpense } = useExpenses();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const fabAnim = useRef(new Animated.Value(1)).current;

  const listData = buildListData(expenses);
  const total = getTotalAmount(expenses);

  const handleEdit = useCallback((id: string) => {
    router.push(`/expense/${id}`);
  }, [router]);

  const handleDelete = useCallback((id: string) => {
    deleteExpense(id);
  }, [deleteExpense]);

  const pressFab = () => {
    Animated.sequence([
      Animated.spring(fabAnim, { toValue: 0.9, useNativeDriver: true }),
      Animated.spring(fabAnim, { toValue: 1, useNativeDriver: true }),
    ]).start(() => router.push('/expense/add'));
  };

  const renderItem = ({ item }: { item: ListItem }) => {
    if (item.type === 'header') {
      return (
        <View style={styles.dateHeader}>
          <Text style={[styles.dateLabel, { color: theme.textSecondary }]}>
            {item.label}
          </Text>
          <View style={[styles.dateLine, { backgroundColor: theme.border }]} />
        </View>
      );
    }
    return (
      <ExpenseCard
        expense={item.expense}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Total Banner */}
      {expenses.length > 0 && (
        <View style={[styles.totalBanner, { backgroundColor: theme.primary }]}>
          <Text style={styles.totalLabel}>Total Spent</Text>
          <Text style={styles.totalAmount}>{formatCurrency(total)}</Text>
          <Text style={styles.totalCount}>{expenses.length} expenses</Text>
        </View>
      )}

      <FlatList
        data={listData}
        keyExtractor={(item) =>
          item.type === 'header' ? `h-${item.date}` : item.expense.id
        }
        renderItem={renderItem}
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 80 },
          expenses.length === 0 && styles.listEmpty,
        ]}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <Animated.View
        style={[
          styles.fabContainer,
          { bottom: insets.bottom + 16, transform: [{ scale: fabAnim }] },
        ]}
      >
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: theme.primary }]}
          onPress={pressFab}
          activeOpacity={0.9}
        >
          <MaterialIcons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  totalBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '600',
  },
  totalAmount: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  totalCount: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  list: { paddingTop: 8 },
  listEmpty: { flex: 1 },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    gap: 10,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    flexShrink: 0,
  },
  dateLine: {
    flex: 1,
    height: 1,
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});
