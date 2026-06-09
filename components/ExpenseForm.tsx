import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { Expense, Category } from '../types/expense';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_ICONS } from '../constants/categories';
import { useTheme } from '../context/ThemeContext';

interface FormData {
  title: string;
  amount: string;
  category: Category;
  date: string;
  notes: string;
}

interface FormErrors {
  title?: string;
  amount?: string;
  date?: string;
}

interface Props {
  initialData?: Partial<Expense>;
  onSubmit: (data: Omit<Expense, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
  submitLabel?: string;
}

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.title.trim()) errors.title = 'Title is required';
  if (!data.amount.trim()) {
    errors.amount = 'Amount is required';
  } else {
    const num = parseFloat(data.amount);
    if (isNaN(num) || num <= 0) errors.amount = 'Amount must be a positive number';
  }
  if (!data.date.trim()) {
    errors.date = 'Date is required';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    errors.date = 'Use format YYYY-MM-DD';
  }
  return errors;
}

export function ExpenseForm({ initialData, onSubmit, onCancel, submitLabel = 'Save' }: Props) {
  const { theme } = useTheme();
  const [form, setForm] = useState<FormData>({
    title: initialData?.title ?? '',
    amount: initialData?.amount?.toString() ?? '',
    category: initialData?.category ?? 'Food',
    date: initialData?.date ?? format(new Date(), 'yyyy-MM-dd'),
    notes: initialData?.notes ?? '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const set = (key: keyof FormData, value: string | Category) =>
    setForm((f) => ({ ...f, [key]: value }));

  const touch = (key: string) =>
    setTouched((t) => ({ ...t, [key]: true }));

  const handleSubmit = () => {
    setTouched({ title: true, amount: true, date: true });
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSubmit({
      title: form.title.trim(),
      amount: parseFloat(form.amount),
      category: form.category,
      date: form.date,
      notes: form.notes.trim() || undefined,
    });
  };

  const inputStyle = (error?: string) => [
    styles.input,
    {
      backgroundColor: theme.inputBackground,
      borderColor: error ? theme.danger : theme.border,
      color: theme.text,
    },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Title */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Title *</Text>
        <TextInput
          style={inputStyle(touched.title ? errors.title : undefined)}
          value={form.title}
          onChangeText={(v) => set('title', v)}
          onBlur={() => {
            touch('title');
            setErrors((e) => ({ ...e, ...validate(form) }));
          }}
          placeholder="e.g. Dinner with friends"
          placeholderTextColor={theme.textMuted}
          returnKeyType="next"
          maxLength={60}
        />
        {touched.title && errors.title ? (
          <Text style={[styles.error, { color: theme.danger }]}>{errors.title}</Text>
        ) : null}
      </View>

      {/* Amount */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Amount (PKR) *</Text>
        <TextInput
          style={inputStyle(touched.amount ? errors.amount : undefined)}
          value={form.amount}
          onChangeText={(v) => set('amount', v)}
          onBlur={() => {
            touch('amount');
            setErrors((e) => ({ ...e, ...validate(form) }));
          }}
          placeholder="e.g. 2200"
          placeholderTextColor={theme.textMuted}
          keyboardType="decimal-pad"
          returnKeyType="next"
        />
        {touched.amount && errors.amount ? (
          <Text style={[styles.error, { color: theme.danger }]}>{errors.amount}</Text>
        ) : null}
      </View>

      {/* Date */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Date *</Text>
        <TextInput
          style={inputStyle(touched.date ? errors.date : undefined)}
          value={form.date}
          onChangeText={(v) => set('date', v)}
          onBlur={() => {
            touch('date');
            setErrors((e) => ({ ...e, ...validate(form) }));
          }}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={theme.textMuted}
          returnKeyType="next"
          maxLength={10}
        />
        {touched.date && errors.date ? (
          <Text style={[styles.error, { color: theme.danger }]}>{errors.date}</Text>
        ) : null}
      </View>

      {/* Category */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Category</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((cat) => {
            const selected = form.category === cat;
            const color = CATEGORY_COLORS[cat];
            const icon = CATEGORY_ICONS[cat] as any;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: selected ? color : theme.inputBackground,
                    borderColor: selected ? color : theme.border,
                  },
                ]}
                onPress={() => set('category', cat)}
                activeOpacity={0.7}
              >
                <MaterialIcons
                  name={icon}
                  size={16}
                  color={selected ? '#fff' : color}
                />
                <Text
                  style={[
                    styles.categoryChipText,
                    { color: selected ? '#fff' : theme.text },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Notes */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>
          Notes <Text style={{ color: theme.textMuted }}>(optional)</Text>
        </Text>
        <TextInput
          style={[inputStyle(), { height: 80, textAlignVertical: 'top' }]}
          value={form.notes}
          onChangeText={(v) => set('notes', v)}
          placeholder="Additional details..."
          placeholderTextColor={theme.textMuted}
          multiline
          maxLength={200}
        />
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.btn, styles.cancelBtn, { borderColor: theme.border }]}
          onPress={onCancel}
          activeOpacity={0.7}
        >
          <Text style={[styles.btnText, { color: theme.textSecondary }]}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.submitBtn, { backgroundColor: theme.primary }]}
          onPress={handleSubmit}
          activeOpacity={0.8}
        >
          <MaterialIcons name="check" size={18} color="#fff" />
          <Text style={[styles.btnText, { color: '#fff' }]}>{submitLabel}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 4,
    paddingBottom: 40,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    fontSize: 15,
  },
  error: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 2,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 14,
  },
  cancelBtn: {
    borderWidth: 1.5,
  },
  submitBtn: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
