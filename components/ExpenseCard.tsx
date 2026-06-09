import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { Expense } from '../types/expense';
import { CategoryBadge } from './CategoryBadge';
import { useTheme } from '../context/ThemeContext';
import { formatCurrency } from '../utils/calculations';
import { CATEGORY_COLORS } from '../constants/categories';

interface Props {
  expense: Expense;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ExpenseCard({ expense, onEdit, onDelete }: Props) {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleDelete = () => {
    Alert.alert('Delete Expense', `Delete "${expense.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => onDelete(expense.id),
      },
    ]);
  };

  const accentColor = CATEGORY_COLORS[expense.category];

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onEdit(expense.id)}
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            shadowColor: theme.shadow,
            borderLeftColor: accentColor,
          },
        ]}
      >
        <View style={[styles.accent, { backgroundColor: accentColor + '15' }]}>
          <View style={[styles.dot, { backgroundColor: accentColor }]} />
        </View>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text
              style={[styles.title, { color: theme.text }]}
              numberOfLines={1}
            >
              {expense.title}
            </Text>
            <Text style={[styles.amount, { color: accentColor }]}>
              {formatCurrency(expense.amount)}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <CategoryBadge category={expense.category} size="sm" />
            <Text style={[styles.date, { color: theme.textMuted }]}>
              {format(new Date(expense.date), 'MMM d, yyyy')}
            </Text>
          </View>

          {expense.notes ? (
            <Text
              style={[styles.notes, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              {expense.notes}
            </Text>
          ) : null}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.primaryLight }]}
            onPress={() => onEdit(expense.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons name="edit" size={16} color={theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.dangerLight }]}
            onPress={handleDelete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons name="delete" size={16} color={theme.danger} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 16,
    borderLeftWidth: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  accent: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 8,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  date: {
    fontSize: 11,
  },
  notes: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingRight: 12,
    paddingLeft: 4,
  },
  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
