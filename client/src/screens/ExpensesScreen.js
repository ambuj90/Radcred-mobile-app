import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { getRelativeTime } from '../utils/formatDate';
import { expenseApi } from '../api/expenseApi';

export const ExpensesScreen = ({ navigation }) => {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const now = new Date();
      const [expensesData, summaryData] = await Promise.all([
        expenseApi.getExpenses({ page: 1, limit: 50 }),
        expenseApi.getSummary(now.getMonth() + 1, now.getFullYear())
      ]);
      setExpenses(expensesData.expenses || []);
      setSummary(summaryData.summary);
    } catch (error) {
      console.error('Load expenses error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getCategoryIcon = (category) => {
    const icons = {
      HOUSING: '🏠',
      UTILITIES: '💡',
      TRANSPORT: '🚗',
      FOOD: '🍔',
      HEALTHCARE: '🏥',
      INSURANCE: '🛡️',
      FINANCIAL: '💳',
      SHOPPING: '🛍️',
      ENTERTAINMENT: '🎬',
      SUBSCRIPTIONS: '📱',
      PERSONAL: '✨',
      PETS: '🐕',
      GIVING: '❤️',
      OTHER: '📦'
    };
    const group = category?.split('_')[0];
    return icons[group] || '📦';
  };

  const renderItem = ({ item }) => (
    <Card style={styles.expenseCard}>
      <View style={styles.expenseHeader}>
        <View style={styles.expenseLeft}>
          <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
          <View>
            <Text style={styles.expenseCategory}>{item.category.replace(/_/g, ' ')}</Text>
            <Text style={styles.expenseDate}>{getRelativeTime(item.date)}</Text>
          </View>
        </View>
        <Text style={styles.expenseAmount}>{formatCurrency(item.amount)}</Text>
      </View>
      {item.description && (
        <Text style={styles.expenseDescription}>{item.description}</Text>
      )}
      <View style={styles.badges}>
        {item.isEssential && (
          <View style={[styles.badge, styles.essentialBadge]}>
            <Text style={styles.badgeText}>Essential</Text>
          </View>
        )}
        {item.paymentMethod && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.paymentMethod.replace(/_/g, ' ')}</Text>
          </View>
        )}
      </View>
    </Card>
  );

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading expenses..." />;
  }

  return (
    <View style={styles.container}>
      {summary && (
        <View style={styles.summaryContainer}>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>This Month's Expenses</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(summary.total)}</Text>
            <View style={styles.summaryBreakdown}>
              <View style={styles.breakdownItem}>
                <Text style={styles.breakdownLabel}>Essential</Text>
                <Text style={styles.breakdownValue}>{formatCurrency(summary.essential)}</Text>
              </View>
              <View style={styles.breakdownItem}>
                <Text style={styles.breakdownLabel}>Non-Essential</Text>
                <Text style={styles.breakdownValue}>{formatCurrency(summary.nonEssential)}</Text>
              </View>
            </View>
          </Card>
        </View>
      )}

      <FlatList
        data={expenses}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💳</Text>
            <Text style={styles.emptyText}>No expenses yet</Text>
            <Text style={styles.emptySubtext}>Track your spending to see insights</Text>
          </View>
        }
      />

      <View style={styles.fab}>
        <Button title="+ Add Expense" variant="danger" onPress={() => {}} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  summaryContainer: {
    padding: theme.spacing.md,
    paddingBottom: 0
  },
  summaryCard: {
    backgroundColor: colors.expense
  },
  summaryLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textWhite,
    opacity: 0.8,
    textAlign: 'center'
  },
  summaryAmount: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textWhite,
    textAlign: 'center',
    marginVertical: theme.spacing.xs
  },
  summaryBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: theme.spacing.sm
  },
  breakdownItem: {
    alignItems: 'center'
  },
  breakdownLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textWhite,
    opacity: 0.8
  },
  breakdownValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textWhite
  },
  listContent: {
    padding: theme.spacing.md
  },
  expenseCard: {
    marginBottom: theme.spacing.sm
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  expenseLeft: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: theme.spacing.sm
  },
  expenseCategory: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    textTransform: 'capitalize'
  },
  expenseDate: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2
  },
  expenseAmount: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: colors.expense
  },
  expenseDescription: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginTop: theme.spacing.sm,
    marginLeft: 36
  },
  badges: {
    flexDirection: 'row',
    marginTop: theme.spacing.sm,
    marginLeft: 36,
    gap: theme.spacing.xs
  },
  badge: {
    backgroundColor: colors.divider,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm
  },
  essentialBadge: {
    backgroundColor: colors.primary + '20'
  },
  badgeText: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    textTransform: 'capitalize'
  },
  empty: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.md
  },
  emptyText: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  emptySubtext: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginTop: theme.spacing.xs
  },
  fab: {
    position: 'absolute',
    bottom: theme.spacing.lg,
    left: theme.spacing.lg,
    right: theme.spacing.lg
  }
});
