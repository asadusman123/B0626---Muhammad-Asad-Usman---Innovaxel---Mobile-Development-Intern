import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useExpenses } from '../../context/ExpenseContext';
import { useTheme } from '../../context/ThemeContext';
import {
  getTotalAmount,
  getCategorySummaries,
  getPieChartData,
  formatCurrency,
} from '../../utils/calculations';
import { CATEGORY_COLORS } from '../../constants/categories';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SummaryScreen() {
  const { expenses } = useExpenses();
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const total = getTotalAmount(expenses);
  const summaries = useMemo(() => getCategorySummaries(expenses), [expenses]);
  const pieData = useMemo(() => getPieChartData(summaries), [summaries]);

  const thisMonth = useMemo(() => {
    const now = new Date();
    const m = now.getMonth();
    const y = now.getFullYear();
    return expenses.filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === m && d.getFullYear() === y;
    });
  }, [expenses]);
  const monthTotal = getTotalAmount(thisMonth);

  if (expenses.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.background }]}>
        <View style={[styles.emptyIcon, { backgroundColor: theme.primaryLight }]}>
          <MaterialIcons name="bar-chart" size={48} color={theme.primary} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.text }]}>No data yet</Text>
        <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
          Add expenses to see your spending summary
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: theme.primary }]}>
          <MaterialIcons name="account-balance-wallet" size={20} color="rgba(255,255,255,0.8)" />
          <Text style={styles.statValue}>{formatCurrency(total)}</Text>
          <Text style={styles.statLabel}>Total Spent</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#10B981' }]}>
          <MaterialIcons name="calendar-today" size={20} color="rgba(255,255,255,0.8)" />
          <Text style={styles.statValue}>{formatCurrency(monthTotal)}</Text>
          <Text style={styles.statLabel}>This Month</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: '#F97316' }]}>
          <MaterialIcons name="receipt" size={20} color="rgba(255,255,255,0.8)" />
          <Text style={styles.statValue}>{expenses.length}</Text>
          <Text style={styles.statLabel}>Total Expenses</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#06B6D4' }]}>
          <MaterialIcons name="trending-up" size={20} color="rgba(255,255,255,0.8)" />
          <Text style={styles.statValue}>
            {expenses.length > 0
              ? formatCurrency(Math.round(total / expenses.length))
              : '—'}
          </Text>
          <Text style={styles.statLabel}>Avg per Expense</Text>
        </View>
      </View>

      {/* Pie Chart */}
      {summaries.length > 0 && (
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Spending by Category
          </Text>
          <PieChart
            data={pieData}
            width={SCREEN_WIDTH - 32}
            height={200}
            chartConfig={{
              color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              backgroundColor: theme.card,
              backgroundGradientFrom: theme.card,
              backgroundGradientTo: theme.card,
              decimalPlaces: 0,
              labelColor: () => theme.textSecondary,
            }}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="8"
            hasLegend={false}
            absolute
          />

          {/* Custom Legend */}
          <View style={styles.legend}>
            {summaries.map((s) => (
              <View key={s.category} style={styles.legendRow}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: CATEGORY_COLORS[s.category] },
                  ]}
                />
                <Text style={[styles.legendCategory, { color: theme.text }]}>
                  {s.category}
                </Text>
                <View style={styles.legendBar}>
                  <View
                    style={[
                      styles.legendBarFill,
                      {
                        width: `${s.percentage}%`,
                        backgroundColor: CATEGORY_COLORS[s.category],
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.legendPct, { color: theme.textMuted }]}>
                  {s.percentage.toFixed(0)}%
                </Text>
                <Text style={[styles.legendAmount, { color: theme.text }]}>
                  {formatCurrency(s.total)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Category Breakdown Cards */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Category Breakdown
        </Text>
        {summaries.map((s) => {
          const color = CATEGORY_COLORS[s.category];
          return (
            <View
              key={s.category}
              style={[
                styles.breakdownCard,
                { backgroundColor: theme.surfaceSecondary, borderLeftColor: color },
              ]}
            >
              <View style={styles.breakdownLeft}>
                <View style={[styles.breakdownDot, { backgroundColor: color }]} />
                <View>
                  <Text style={[styles.breakdownCat, { color: theme.text }]}>
                    {s.category}
                  </Text>
                  <Text style={[styles.breakdownCount, { color: theme.textMuted }]}>
                    {s.count} {s.count === 1 ? 'expense' : 'expenses'}
                  </Text>
                </View>
              </View>
              <View style={styles.breakdownRight}>
                <Text style={[styles.breakdownAmount, { color }]}>
                  {formatCurrency(s.total)}
                </Text>
                <Text style={[styles.breakdownPct, { color: theme.textMuted }]}>
                  {s.percentage.toFixed(1)}%
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  statValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  statLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '500',
  },
  section: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  legend: { gap: 10, marginTop: 4 },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  legendCategory: {
    fontSize: 12,
    fontWeight: '500',
    width: 90,
    flexShrink: 0,
  },
  legendBar: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  legendBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  legendPct: {
    fontSize: 11,
    width: 32,
    textAlign: 'right',
    flexShrink: 0,
  },
  legendAmount: {
    fontSize: 12,
    fontWeight: '600',
    width: 72,
    textAlign: 'right',
    flexShrink: 0,
  },
  breakdownCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderLeftWidth: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  breakdownLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  breakdownDot: { width: 10, height: 10, borderRadius: 5 },
  breakdownCat: { fontSize: 14, fontWeight: '600' },
  breakdownCount: { fontSize: 11, marginTop: 2 },
  breakdownRight: { alignItems: 'flex-end' },
  breakdownAmount: { fontSize: 15, fontWeight: '700' },
  breakdownPct: { fontSize: 11, marginTop: 2 },
});
