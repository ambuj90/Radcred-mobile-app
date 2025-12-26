import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { TransactionList } from '../components/TransactionList';
import { formatCurrency } from '../utils/formatCurrency';
import { expenseApi } from '../api/expenseApi';

const CATEGORY_GROUPS = [
  { key: 'all', label: 'All', icon: '📊' },
  { key: 'HOUSING', label: 'Housing', icon: '🏠' },
  { key: 'UTILITIES', label: 'Utilities', icon: '💡' },
  { key: 'TRANSPORT', label: 'Transport', icon: '🚗' },
  { key: 'FOOD', label: 'Food', icon: '🍔' },
  { key: 'HEALTHCARE', label: 'Healthcare', icon: '🏥' },
  { key: 'SHOPPING', label: 'Shopping', icon: '🛍️' },
  { key: 'ENTERTAINMENT', label: 'Entertainment', icon: '🎬' }
];

export const ExpensesScreen = ({ navigation }) => {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const loadData = useCallback(async (pageNum = 1, append = false) => {
    try {
      const now = new Date();
      const params = {
        page: pageNum,
        limit: 20,
        ...(selectedFilter !== 'all' && { categoryGroup: selectedFilter })
      };

      const [expensesData, summaryData, breakdownData] = await Promise.all([
        expenseApi.getExpenses(params),
        pageNum === 1 ? expenseApi.getSummary(now.getMonth() + 1, now.getFullYear()) : Promise.resolve(null),
        pageNum === 1 ? expenseApi.getByCategory(now.getMonth() + 1, now.getFullYear()) : Promise.resolve(null)
      ]);

      const newExpenses = expensesData.expenses || [];
      
      if (append) {
        setExpenses(prev => [...prev, ...newExpenses]);
      } else {
        setExpenses(newExpenses);
      }

      if (summaryData?.summary) {
        setSummary(summaryData.summary);
      }

      if (breakdownData?.breakdown) {
        setCategoryBreakdown(breakdownData.breakdown);
      }

      setHasMore(newExpenses.length === 20);
      setPage(pageNum);
    } catch (error) {
      console.error('Load expenses error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedFilter]);

  useEffect(() => {
    setLoading(true);
    loadData(1);
  }, [selectedFilter]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData(1);
    });
    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData(1);
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      loadData(page + 1, true);
    }
  };

  const handleDelete = async (item) => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete this ${formatCurrency(item.amount)} expense?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await expenseApi.deleteExpense(item._id);
              loadData(1);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete expense');
            }
          }
        }
      ]
    );
  };

  const handleItemPress = (item) => {
    Alert.alert(
      'Expense Details',
      `Category: ${item.category?.replace(/_/g, ' ')}\nAmount: ${formatCurrency(item.amount)}\nDescription: ${item.description || 'N/A'}\nPayment: ${item.paymentMethod?.replace(/_/g, ' ') || 'N/A'}`,
      [
        { text: 'Close' },
        { text: 'Delete', style: 'destructive', onPress: () => handleDelete(item) }
      ]
    );
  };

  const topCategories = categoryBreakdown
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const ListHeader = () => (
    <View>
      {summary && (
        <View style={styles.summaryContainer}>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>This Month's Expenses</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(summary.total || 0)}</Text>
            <View style={styles.summaryBreakdown}>
              <View style={styles.breakdownItem}>
                <Text style={styles.breakdownValue}>{formatCurrency(summary.essential || 0)}</Text>
                <Text style={styles.breakdownLabel}>Essential</Text>
              </View>
              <View style={styles.breakdownDivider} />
              <View style={styles.breakdownItem}>
                <Text style={styles.breakdownValue}>{formatCurrency(summary.nonEssential || 0)}</Text>
                <Text style={styles.breakdownLabel}>Non-Essential</Text>
              </View>
            </View>
          </Card>
        </View>
      )}

      {topCategories.length > 0 && (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Top Categories</Text>
          {topCategories.map((cat, index) => {
            const maxAmount = topCategories[0]?.amount || 1;
            const percentage = (cat.amount / maxAmount) * 100;
            
            return (
              <View key={cat.category || index} style={styles.categoryBar}>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>
                    {cat.category?.replace(/_/g, ' ') || 'Other'}
                  </Text>
                  <Text style={styles.categoryAmount}>{formatCurrency(cat.amount)}</Text>
                </View>
                <View style={styles.barContainer}>
                  <View 
                    style={[
                      styles.barFill, 
                      { 
                        width: `${percentage}%`,
                        backgroundColor: index === 0 ? colors.expense : 
                                        index === 1 ? colors.warning : 
                                        colors.primary
                      }
                    ]} 
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATEGORY_GROUPS.map(filter => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                selectedFilter === filter.key && styles.filterChipActive
              ]}
              onPress={() => setSelectedFilter(filter.key)}
            >
              <Text style={styles.filterIcon}>{filter.icon}</Text>
              <Text style={[
                styles.filterChipText,
                selectedFilter === filter.key && styles.filterChipTextActive
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.sectionTitle}>Recent Expenses</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TransactionList
        data={expenses}
        type="expense"
        loading={loading}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReached={loadMore}
        onItemPress={handleItemPress}
        onDeleteItem={handleDelete}
        hasMore={hasMore}
        ListHeaderComponent={ListHeader}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddExpense')}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>+</Text>
        <Text style={styles.fabText}>Add Expense</Text>
      </TouchableOpacity>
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
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.sm
  },
  breakdownItem: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg
  },
  breakdownDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.textWhite,
    opacity: 0.3
  },
  breakdownValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textWhite
  },
  breakdownLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textWhite,
    opacity: 0.8
  },
  chartContainer: {
    padding: theme.spacing.md,
    backgroundColor: colors.surface,
    margin: theme.spacing.md,
    marginBottom: 0,
    borderRadius: theme.borderRadius.lg
  },
  chartTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.md
  },
  categoryBar: {
    marginBottom: theme.spacing.sm
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4
  },
  categoryName: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    textTransform: 'capitalize'
  },
  categoryAmount: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  barContainer: {
    height: 8,
    backgroundColor: colors.divider,
    borderRadius: 4,
    overflow: 'hidden'
  },
  barFill: {
    height: '100%',
    borderRadius: 4
  },
  filterContainer: {
    paddingVertical: theme.spacing.md,
    paddingLeft: theme.spacing.md
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    marginRight: theme.spacing.xs,
    borderRadius: theme.borderRadius.round,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  filterChipActive: {
    backgroundColor: colors.expense,
    borderColor: colors.expense
  },
  filterIcon: {
    fontSize: 14,
    marginRight: 4
  },
  filterChipText: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  filterChipTextActive: {
    color: colors.textWhite,
    fontWeight: theme.fontWeight.medium
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm
  },
  fab: {
    position: 'absolute',
    bottom: theme.spacing.lg,
    right: theme.spacing.md,
    left: theme.spacing.md,
    backgroundColor: colors.expense,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadow.lg
  },
  fabIcon: {
    fontSize: 24,
    color: colors.textWhite,
    marginRight: theme.spacing.sm
  },
  fabText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textWhite
  }
});
