import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { savingsApi } from '../api/savingsApi';

const CATEGORY_ICONS = {
  EMERGENCY_FUND: '🆘',
  RETIREMENT_401K: '👴',
  RETIREMENT_IRA: '🏦',
  RETIREMENT_ROTH_IRA: '💎',
  HSA: '🏥',
  COLLEGE_529: '🎓',
  HOME_DOWN_PAYMENT: '🏠',
  VACATION: '✈️',
  CAR: '🚗',
  WEDDING: '💒',
  INVESTMENT: '📈',
  BUSINESS: '🏢',
  OTHER: '🎯'
};

const PRIORITY_COLORS = {
  HIGH: colors.error,
  MEDIUM: colors.warning,
  LOW: colors.success
};

export const SavingsScreen = ({ navigation }) => {
  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [goalsData, summaryData] = await Promise.all([
        savingsApi.getGoals(),
        savingsApi.getSummary()
      ]);

      setGoals(goalsData?.goals || []);
      setSummary(summaryData?.summary || null);
    } catch (error) {
      console.error('Load savings error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleAddContribution = (goal) => {
    Alert.prompt(
      'Add Contribution',
      `Enter amount to add to "${goal.name}"`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: async (amount) => {
            const value = parseFloat(amount);
            if (isNaN(value) || value <= 0) {
              Alert.alert('Error', 'Please enter a valid amount');
              return;
            }
            try {
              await savingsApi.addContribution(goal._id, { amount: value });
              Alert.alert('Success', `Added ${formatCurrency(value)} to ${goal.name}`);
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Failed to add contribution');
            }
          }
        }
      ],
      'plain-text',
      '',
      'decimal-pad'
    );
  };

  const handleGoalPress = (goal) => {
    const progress = goal.progress || ((goal.currentAmount / goal.targetAmount) * 100);
    const remaining = goal.targetAmount - goal.currentAmount;
    
    Alert.alert(
      goal.name,
      `Category: ${goal.category?.replace(/_/g, ' ')}\n` +
      `Progress: ${progress.toFixed(1)}%\n` +
      `Current: ${formatCurrency(goal.currentAmount)}\n` +
      `Target: ${formatCurrency(goal.targetAmount)}\n` +
      `Remaining: ${formatCurrency(remaining > 0 ? remaining : 0)}\n` +
      `Monthly: ${formatCurrency(goal.monthlyContribution || 0)}\n` +
      `Target Date: ${goal.targetDate ? formatDate(goal.targetDate) : 'Not set'}`,
      [
        { text: 'Close' },
        { text: 'Add Funds', onPress: () => handleAddContribution(goal) },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => handleDelete(goal)
        }
      ]
    );
  };

  const handleDelete = (goal) => {
    Alert.alert(
      'Delete Goal',
      `Are you sure you want to delete "${goal.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await savingsApi.deleteGoal(goal._id);
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete goal');
            }
          }
        }
      ]
    );
  };

  const getEstimatedCompletion = (goal) => {
    const remaining = goal.targetAmount - goal.currentAmount;
    if (remaining <= 0) return 'Completed!';
    if (!goal.monthlyContribution || goal.monthlyContribution <= 0) return 'Set monthly contribution';
    
    const monthsToGoal = Math.ceil(remaining / goal.monthlyContribution);
    const completionDate = new Date();
    completionDate.setMonth(completionDate.getMonth() + monthsToGoal);
    return formatDate(completionDate);
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading savings..." />;
  }

  const totalSaved = summary?.totalSaved || goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
  const totalTarget = summary?.totalTarget || goals.reduce((sum, g) => sum + (g.targetAmount || 0), 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
    >
      <Card style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Total Savings Progress</Text>
        <View style={styles.summaryAmounts}>
          <Text style={styles.currentAmount}>{formatCurrency(totalSaved)}</Text>
          <Text style={styles.separator}>/</Text>
          <Text style={styles.targetAmount}>{formatCurrency(totalTarget)}</Text>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(overallProgress, 100)}%` }]} />
          </View>
          <Text style={styles.progressPercent}>{overallProgress.toFixed(0)}%</Text>
        </View>
        <View style={styles.summaryStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{goals.length}</Text>
            <Text style={styles.statLabel}>Active Goals</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {formatCurrency(goals.reduce((sum, g) => sum + (g.monthlyContribution || 0), 0))}
            </Text>
            <Text style={styles.statLabel}>Monthly Total</Text>
          </View>
        </View>
      </Card>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your Savings Goals</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddSavingsGoal')}>
          <Text style={styles.addLink}>+ Add Goal</Text>
        </TouchableOpacity>
      </View>

      {goals.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🎯</Text>
          <Text style={styles.emptyTitle}>No savings goals yet</Text>
          <Text style={styles.emptySubtitle}>Start by creating your first savings goal</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate('AddSavingsGoal')}
          >
            <Text style={styles.emptyButtonText}>Create Goal</Text>
          </TouchableOpacity>
        </Card>
      ) : (
        goals.map((goal) => {
          const progress = goal.progress || ((goal.currentAmount / goal.targetAmount) * 100);
          const remaining = goal.targetAmount - goal.currentAmount;

          return (
            <TouchableOpacity
              key={goal._id}
              onPress={() => handleGoalPress(goal)}
              activeOpacity={0.7}
            >
              <Card style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <View style={styles.goalIconContainer}>
                    <Text style={styles.goalIcon}>{CATEGORY_ICONS[goal.category] || '🎯'}</Text>
                  </View>
                  <View style={styles.goalInfo}>
                    <Text style={styles.goalName}>{goal.name}</Text>
                    <Text style={styles.goalCategory}>{goal.category?.replace(/_/g, ' ')}</Text>
                  </View>
                  {goal.priority && (
                    <View style={[styles.priorityBadge, { backgroundColor: (PRIORITY_COLORS[goal.priority] || colors.info) + '20' }]}>
                      <Text style={[styles.priorityText, { color: PRIORITY_COLORS[goal.priority] || colors.info }]}>
                        {goal.priority}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.goalProgress}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { 
                          width: `${Math.min(progress, 100)}%`,
                          backgroundColor: progress >= 100 ? colors.success : colors.savings
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.goalProgressText}>{progress.toFixed(0)}%</Text>
                </View>

                <View style={styles.goalAmounts}>
                  <Text style={styles.goalCurrentAmount}>{formatCurrency(goal.currentAmount)}</Text>
                  <Text style={styles.goalAmountSeparator}>of</Text>
                  <Text style={styles.goalTargetAmount}>{formatCurrency(goal.targetAmount)}</Text>
                </View>

                <View style={styles.goalFooter}>
                  <View style={styles.goalMeta}>
                    <Text style={styles.goalMetaLabel}>Monthly</Text>
                    <Text style={styles.goalMetaValue}>{formatCurrency(goal.monthlyContribution || 0)}</Text>
                  </View>
                  <View style={styles.goalMeta}>
                    <Text style={styles.goalMetaLabel}>Target Date</Text>
                    <Text style={styles.goalMetaValue}>
                      {goal.targetDate ? formatDate(goal.targetDate) : 'Not set'}
                    </Text>
                  </View>
                  <View style={styles.goalMeta}>
                    <Text style={styles.goalMetaLabel}>Est. Completion</Text>
                    <Text style={styles.goalMetaValue}>{getEstimatedCompletion(goal)}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.addFundsButton}
                  onPress={() => handleAddContribution(goal)}
                >
                  <Text style={styles.addFundsText}>+ Add Funds</Text>
                </TouchableOpacity>
              </Card>
            </TouchableOpacity>
          );
        })
      )}

      <TouchableOpacity
        style={styles.aiTipCard}
        onPress={() => navigation.navigate('Profile')}
      >
        <Text style={styles.aiTipIcon}>🤖</Text>
        <View style={styles.aiTipContent}>
          <Text style={styles.aiTipTitle}>Get AI Savings Tips</Text>
          <Text style={styles.aiTipSubtitle}>Personalized advice to reach your goals faster</Text>
        </View>
        <Text style={styles.aiTipArrow}>→</Text>
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    padding: theme.spacing.md
  },
  summaryCard: {
    backgroundColor: colors.savings,
    marginBottom: theme.spacing.md
  },
  summaryTitle: {
    fontSize: theme.fontSize.sm,
    color: colors.textWhite,
    opacity: 0.8,
    textAlign: 'center'
  },
  summaryAmounts: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    marginTop: theme.spacing.xs
  },
  currentAmount: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textWhite
  },
  separator: {
    fontSize: theme.fontSize.xl,
    color: colors.textWhite,
    opacity: 0.6,
    marginHorizontal: theme.spacing.xs
  },
  targetAmount: {
    fontSize: theme.fontSize.lg,
    color: colors.textWhite,
    opacity: 0.8
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.md
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.textWhite,
    borderRadius: 4
  },
  progressPercent: {
    marginLeft: theme.spacing.sm,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textWhite,
    width: 45,
    textAlign: 'right'
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)'
  },
  statItem: {
    alignItems: 'center'
  },
  statValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textWhite
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textWhite,
    opacity: 0.8
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  addLink: {
    fontSize: theme.fontSize.md,
    color: colors.savings,
    fontWeight: theme.fontWeight.medium
  },
  emptyCard: {
    alignItems: 'center',
    padding: theme.spacing.xl
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.md
  },
  emptyTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: 'center'
  },
  emptyButton: {
    marginTop: theme.spacing.lg,
    backgroundColor: colors.savings,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md
  },
  emptyButtonText: {
    color: colors.textWhite,
    fontWeight: theme.fontWeight.semibold
  },
  goalCard: {
    marginBottom: theme.spacing.md
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  goalIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.savings + '20',
    alignItems: 'center',
    justifyContent: 'center'
  },
  goalIcon: {
    fontSize: 24
  },
  goalInfo: {
    flex: 1,
    marginLeft: theme.spacing.sm
  },
  goalName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  goalCategory: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    textTransform: 'capitalize'
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm
  },
  priorityText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold
  },
  goalProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.md
  },
  goalProgressText: {
    marginLeft: theme.spacing.sm,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: colors.savings,
    width: 40,
    textAlign: 'right'
  },
  goalAmounts: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: theme.spacing.xs
  },
  goalCurrentAmount: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  goalAmountSeparator: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginHorizontal: 4
  },
  goalTargetAmount: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary
  },
  goalFooter: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider
  },
  goalMeta: {
    flex: 1
  },
  goalMetaLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  goalMetaValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  addFundsButton: {
    marginTop: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
    backgroundColor: colors.savings + '15',
    borderRadius: theme.borderRadius.md
  },
  addFundsText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: colors.savings
  },
  aiTipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginTop: theme.spacing.md,
    ...theme.shadow.md
  },
  aiTipIcon: {
    fontSize: 32,
    marginRight: theme.spacing.md
  },
  aiTipContent: {
    flex: 1
  },
  aiTipTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textWhite
  },
  aiTipSubtitle: {
    fontSize: theme.fontSize.xs,
    color: colors.textWhite,
    opacity: 0.8
  },
  aiTipArrow: {
    fontSize: theme.fontSize.xl,
    color: colors.textWhite
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
