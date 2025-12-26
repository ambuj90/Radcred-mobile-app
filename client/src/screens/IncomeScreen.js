import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { TransactionList } from '../components/TransactionList';
import { formatCurrency } from '../utils/formatCurrency';
import { incomeApi } from '../api/incomeApi';

const SOURCE_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'SALARY', label: 'Salary' },
  { key: 'WAGES', label: 'Wages' },
  { key: 'FREELANCE', label: 'Freelance' },
  { key: 'BUSINESS', label: 'Business' },
  { key: 'RENTAL', label: 'Rental' },
  { key: 'DIVIDENDS', label: 'Dividends' },
  { key: 'OTHER', label: 'Other' }
];

export const IncomeScreen = ({ navigation }) => {
  const [incomes, setIncomes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const loadData = useCallback(async (pageNum = 1, append = false) => {
    try {
      const now = new Date();
      const params = {
        page: pageNum,
        limit: 20,
        ...(selectedFilter !== 'all' && { source: selectedFilter })
      };

      const [incomesData, summaryData] = await Promise.all([
        incomeApi.getIncomes(params),
        pageNum === 1 ? incomeApi.getMonthlySummary(now.getMonth() + 1, now.getFullYear()) : Promise.resolve(null)
      ]);

      const newIncomes = incomesData.incomes || [];
      
      if (append) {
        setIncomes(prev => [...prev, ...newIncomes]);
      } else {
        setIncomes(newIncomes);
      }

      if (summaryData?.summary) {
        setSummary(summaryData.summary);
      }

      setHasMore(newIncomes.length === 20);
      setPage(pageNum);
    } catch (error) {
      console.error('Load income error:', error);
      Alert.alert('Error', 'Failed to load income data');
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
      'Delete Income',
      `Are you sure you want to delete this ${formatCurrency(item.amount)} income entry?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await incomeApi.deleteIncome(item._id);
              loadData(1);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete income');
            }
          }
        }
      ]
    );
  };

  const handleItemPress = (item) => {
    Alert.alert(
      'Income Details',
      `Source: ${item.source?.replace(/_/g, ' ')}\nAmount: ${formatCurrency(item.amount)}\nDescription: ${item.description || 'N/A'}`,
      [
        { text: 'Close' },
        { text: 'Delete', style: 'destructive', onPress: () => handleDelete(item) }
      ]
    );
  };

  const ListHeader = () => (
    <View>
      {summary && (
        <View style={styles.summaryContainer}>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>This Month's Income</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(summary.total || 0)}</Text>
            <View style={styles.summaryStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{summary.count || 0}</Text>
                <Text style={styles.statLabel}>Entries</Text>
              </View>
              {summary.recurringTotal > 0 && (
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{formatCurrency(summary.recurringTotal)}</Text>
                  <Text style={styles.statLabel}>Recurring</Text>
                </View>
              )}
            </View>
          </Card>
        </View>
      )}

      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Filter by source:</Text>
        <View style={styles.filterScroll}>
          {SOURCE_FILTERS.map(filter => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                selectedFilter === filter.key && styles.filterChipActive
              ]}
              onPress={() => setSelectedFilter(filter.key)}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilter === filter.key && styles.filterChipTextActive
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Recent Income</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TransactionList
        data={incomes}
        type="income"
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
        onPress={() => navigation.navigate('AddIncome')}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>+</Text>
        <Text style={styles.fabText}>Add Income</Text>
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
    backgroundColor: colors.income,
    alignItems: 'center'
  },
  summaryLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textWhite,
    opacity: 0.8
  },
  summaryAmount: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textWhite,
    marginVertical: theme.spacing.xs
  },
  summaryStats: {
    flexDirection: 'row',
    marginTop: theme.spacing.sm
  },
  statItem: {
    alignItems: 'center',
    marginHorizontal: theme.spacing.md
  },
  statValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textWhite
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textWhite,
    opacity: 0.8
  },
  filterContainer: {
    padding: theme.spacing.md
  },
  filterLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: theme.spacing.sm
  },
  filterScroll: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs
  },
  filterChip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.round,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  filterChipActive: {
    backgroundColor: colors.income,
    borderColor: colors.income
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
    backgroundColor: colors.income,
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
