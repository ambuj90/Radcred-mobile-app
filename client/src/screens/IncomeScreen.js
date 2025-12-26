import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, getRelativeTime } from '../utils/formatDate';
import { incomeApi } from '../api/incomeApi';

export const IncomeScreen = ({ navigation }) => {
  const [incomes, setIncomes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const now = new Date();
      const [incomesData, summaryData] = await Promise.all([
        incomeApi.getIncomes({ page: 1, limit: 50 }),
        incomeApi.getMonthlySummary(now.getMonth() + 1, now.getFullYear())
      ]);
      setIncomes(incomesData.incomes || []);
      setSummary(summaryData.summary);
    } catch (error) {
      console.error('Load income error:', error);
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

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Income',
      'Are you sure you want to delete this income entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await incomeApi.deleteIncome(id);
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete income');
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <Card style={styles.incomeCard} onPress={() => {}}>
      <View style={styles.incomeHeader}>
        <View>
          <Text style={styles.incomeSource}>{item.source.replace(/_/g, ' ')}</Text>
          <Text style={styles.incomeDate}>{getRelativeTime(item.date)}</Text>
        </View>
        <Text style={styles.incomeAmount}>{formatCurrency(item.amount)}</Text>
      </View>
      {item.description && (
        <Text style={styles.incomeDescription}>{item.description}</Text>
      )}
      {item.isRecurring && (
        <View style={styles.recurringBadge}>
          <Text style={styles.recurringText}>🔄 Recurring</Text>
        </View>
      )}
    </Card>
  );

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading income..." />;
  }

  return (
    <View style={styles.container}>
      {summary && (
        <View style={styles.summaryContainer}>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>This Month's Income</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(summary.total)}</Text>
            <Text style={styles.summaryCount}>{summary.count} entries</Text>
          </Card>
        </View>
      )}

      <FlatList
        data={incomes}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💰</Text>
            <Text style={styles.emptyText}>No income entries yet</Text>
            <Text style={styles.emptySubtext}>Add your first income to get started</Text>
          </View>
        }
      />

      <View style={styles.fab}>
        <Button title="+ Add Income" onPress={() => {}} />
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
    backgroundColor: colors.primary,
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
  summaryCount: {
    fontSize: theme.fontSize.sm,
    color: colors.textWhite,
    opacity: 0.8
  },
  listContent: {
    padding: theme.spacing.md
  },
  incomeCard: {
    marginBottom: theme.spacing.sm
  },
  incomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  incomeSource: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    textTransform: 'capitalize'
  },
  incomeDate: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2
  },
  incomeAmount: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: colors.income
  },
  incomeDescription: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginTop: theme.spacing.sm
  },
  recurringBadge: {
    marginTop: theme.spacing.sm,
    backgroundColor: colors.info + '20',
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm
  },
  recurringText: {
    fontSize: theme.fontSize.xs,
    color: colors.info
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
