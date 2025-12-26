import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { savingsApi } from '../api/savingsApi';

export const SavingsScreen = ({ navigation }) => {
  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [goalsData, summaryData] = await Promise.all([
        savingsApi.getGoals(),
        savingsApi.getSummary()
      ]);
      setGoals(goalsData.goals || []);
      setSummary(summaryData.summary);
    } catch (error) {
      console.error('Load savings error:', error);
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
      EMERGENCY_FUND: '🆘',
      RETIREMENT_401K: '👴',
      RETIREMENT_IRA: '🏦',
      RETIREMENT_ROTH_IRA: '📈',
      HOME_DOWN_PAYMENT: '🏠',
      CAR_PURCHASE: '🚗',
      VACATION: '✈️',
      WEDDING: '💒',
      EDUCATION_529: '🎓',
      COLLEGE_SAVINGS: '📚',
      MEDICAL_HSA: '🏥',
      DEBT_PAYOFF: '💳',
      BIG_PURCHASE: '🛍️',
      INVESTMENT: '📊',
      OTHER: '🎯'
    };
    return icons[category] || '🎯';
  };

  const renderGoal = ({ item }) => {
    const progress = item.progress || 0;
    
    return (
      <Card style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <View style={styles.goalLeft}>
            <Text style={styles.goalIcon}>{getCategoryIcon(item.category)}</Text>
            <View>
              <Text style={styles.goalName}>{item.name}</Text>
              <Text style={styles.goalCategory}>{item.category.replace(/_/g, ' ')}</Text>
            </View>
          </View>
          <View style={[styles.priorityBadge, styles[`priority${item.priority}`]]}>
            <Text style={styles.priorityText}>{item.priority}</Text>
          </View>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%` }]} />
          </View>
          <Text style={styles.progressText}>{progress.toFixed(0)}%</Text>
        </View>

        <View style={styles.amountRow}>
          <View>
            <Text style={styles.amountLabel}>Saved</Text>
            <Text style={styles.amountValue}>{formatCurrency(item.currentAmount)}</Text>
          </View>
          <View style={styles.amountRight}>
            <Text style={styles.amountLabel}>Target</Text>
            <Text style={styles.amountValue}>{formatCurrency(item.targetAmount)}</Text>
          </View>
        </View>

        {item.monthlyTarget && (
          <Text style={styles.monthlyTarget}>
            Monthly target: {formatCurrency(item.monthlyTarget)}
          </Text>
        )}

        <Button
          title="Add Contribution"
          variant="secondary"
          size="small"
          onPress={() => {}}
          style={styles.contributeButton}
        />
      </Card>
    );
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading savings goals..." />;
  }

  return (
    <View style={styles.container}>
      {summary && (
        <View style={styles.summaryContainer}>
          <Card style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Total Saved</Text>
                <Text style={styles.summaryValue}>{formatCurrency(summary.totalSaved)}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Overall Progress</Text>
                <Text style={styles.summaryValue}>{summary.overallProgress?.toFixed(0) || 0}%</Text>
              </View>
            </View>
          </Card>
        </View>
      )}

      <FlatList
        data={goals}
        keyExtractor={(item) => item._id}
        renderItem={renderGoal}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyText}>No savings goals yet</Text>
            <Text style={styles.emptySubtext}>Set goals to start saving smarter</Text>
          </View>
        }
      />

      <View style={styles.fab}>
        <Button title="+ Create Goal" variant="success" onPress={() => {}} />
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
    backgroundColor: colors.savings
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center'
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.textWhite,
    opacity: 0.3
  },
  summaryLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textWhite,
    opacity: 0.8
  },
  summaryValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textWhite,
    marginTop: 4
  },
  listContent: {
    padding: theme.spacing.md
  },
  goalCard: {
    marginBottom: theme.spacing.md
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm
  },
  goalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  goalIcon: {
    fontSize: 32,
    marginRight: theme.spacing.sm
  },
  goalName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  goalCategory: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    textTransform: 'capitalize'
  },
  priorityBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm
  },
  priorityHIGH: {
    backgroundColor: colors.error + '20'
  },
  priorityMEDIUM: {
    backgroundColor: colors.warning + '20'
  },
  priorityLOW: {
    backgroundColor: colors.success + '20'
  },
  priorityText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold
  },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.divider,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: theme.spacing.sm
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.savings,
    borderRadius: 4
  },
  progressText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: colors.savings,
    width: 40,
    textAlign: 'right'
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm
  },
  amountRight: {
    alignItems: 'flex-end'
  },
  amountLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  amountValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  monthlyTarget: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: theme.spacing.sm
  },
  contributeButton: {
    marginTop: theme.spacing.xs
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
