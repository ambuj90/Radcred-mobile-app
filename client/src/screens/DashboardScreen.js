import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { formatMonthYear } from '../utils/formatDate';
import { useAuth } from '../context/AuthContext';
import { expenseApi } from '../api/expenseApi';
import { savingsApi } from '../api/savingsApi';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  
  const [data, setData] = useState({
    cashflow: null,
    budgetAnalysis: null,
    alerts: [],
    savingsGoals: []
  });

  const loadDashboard = useCallback(async () => {
    try {
      const [cashflow, budgetAnalysis, alerts, savingsGoals] = await Promise.all([
        expenseApi.getCashflow(selectedMonth, selectedYear).catch(() => null),
        expenseApi.getBudgetAnalysis(selectedMonth, selectedYear).catch(() => null),
        expenseApi.getAlerts(selectedMonth, selectedYear).catch(() => ({ alerts: [] })),
        savingsApi.getGoals().catch(() => ({ goals: [] }))
      ]);

      setData({
        cashflow: cashflow?.cashflow || cashflow,
        budgetAnalysis: budgetAnalysis?.analysis || budgetAnalysis,
        alerts: alerts?.alerts || [],
        savingsGoals: (savingsGoals?.goals || []).slice(0, 3)
      });
    } catch (error) {
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  const changeMonth = (direction) => {
    let newMonth = selectedMonth + direction;
    let newYear = selectedYear;
    
    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }
    
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
  };

  const getBudgetColor = (actual, target) => {
    const ratio = actual / target;
    if (ratio <= 0.9) return colors.success;
    if (ratio <= 1.0) return colors.warning;
    return colors.error;
  };

  const getBudgetStatus = (actual, target) => {
    const ratio = actual / target;
    if (ratio <= 0.9) return 'On Track';
    if (ratio <= 1.0) return 'Close';
    return 'Over Budget';
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading dashboard..." />;
  }

  const { cashflow, budgetAnalysis, alerts, savingsGoals } = data;
  const income = cashflow?.income || cashflow?.totalIncome || 0;
  const expenses = cashflow?.expenses || cashflow?.totalExpenses || 0;
  const netCashflow = cashflow?.netCashflow || (income - expenses);
  const savingsRate = cashflow?.savingsRate || (income > 0 ? ((income - expenses) / income * 100) : 0);

  const needs = budgetAnalysis?.needs || { percentage: 0, amount: 0 };
  const wants = budgetAnalysis?.wants || { percentage: 0, amount: 0 };
  const savings = budgetAnalysis?.savings || { percentage: 0, amount: 0 };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.firstName || 'User'}!</Text>
          <Text style={styles.subGreeting}>Here's your financial overview</Text>
        </View>
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.monthArrow}>
            <Text style={styles.arrowText}>◀</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowMonthPicker(!showMonthPicker)}>
            <Text style={styles.monthText}>
              {MONTHS[selectedMonth - 1]} {selectedYear}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => changeMonth(1)} style={styles.monthArrow}>
            <Text style={styles.arrowText}>▶</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.summaryCards}>
        <View style={styles.summaryRow}>
          <Card style={[styles.summaryCard, styles.incomeCard]}>
            <Text style={styles.cardIcon}>💰</Text>
            <Text style={styles.cardLabel}>Total Income</Text>
            <Text style={[styles.cardValue, { color: colors.income }]}>
              {formatCurrency(income)}
            </Text>
          </Card>
          <Card style={[styles.summaryCard, styles.expenseCard]}>
            <Text style={styles.cardIcon}>💳</Text>
            <Text style={styles.cardLabel}>Total Expenses</Text>
            <Text style={[styles.cardValue, { color: colors.expense }]}>
              {formatCurrency(expenses)}
            </Text>
          </Card>
        </View>

        <Card style={styles.netCashflowCard}>
          <View style={styles.netCashflowRow}>
            <View>
              <Text style={styles.netCashflowLabel}>Net Cash Flow</Text>
              <Text style={[
                styles.netCashflowValue,
                { color: netCashflow >= 0 ? colors.success : colors.error }
              ]}>
                {netCashflow >= 0 ? '+' : ''}{formatCurrency(netCashflow)}
              </Text>
            </View>
            <View style={styles.savingsRateContainer}>
              <Text style={styles.savingsRateValue}>{savingsRate.toFixed(1)}%</Text>
              <Text style={styles.savingsRateLabel}>Savings Rate</Text>
            </View>
          </View>
        </Card>
      </View>

      <Card title="50/30/20 Budget" subtitle="Track your spending allocation" style={styles.budgetCard}>
        <View style={styles.budgetItem}>
          <View style={styles.budgetHeader}>
            <Text style={styles.budgetLabel}>Needs (Target: 50%)</Text>
            <View style={[styles.statusBadge, { backgroundColor: getBudgetColor(needs.percentage, 50) + '20' }]}>
              <Text style={[styles.statusText, { color: getBudgetColor(needs.percentage, 50) }]}>
                {getBudgetStatus(needs.percentage, 50)}
              </Text>
            </View>
          </View>
          <View style={styles.budgetBarContainer}>
            <View style={styles.budgetBar}>
              <View 
                style={[
                  styles.budgetProgress, 
                  { 
                    width: `${Math.min(needs.percentage * 2, 100)}%`,
                    backgroundColor: getBudgetColor(needs.percentage, 50)
                  }
                ]} 
              />
              <View style={[styles.targetMarker, { left: '100%' }]} />
            </View>
            <Text style={styles.budgetPercent}>{needs.percentage?.toFixed(0) || 0}%</Text>
          </View>
          <Text style={styles.budgetAmount}>{formatCurrency(needs.amount || 0)}</Text>
        </View>

        <View style={styles.budgetItem}>
          <View style={styles.budgetHeader}>
            <Text style={styles.budgetLabel}>Wants (Target: 30%)</Text>
            <View style={[styles.statusBadge, { backgroundColor: getBudgetColor(wants.percentage, 30) + '20' }]}>
              <Text style={[styles.statusText, { color: getBudgetColor(wants.percentage, 30) }]}>
                {getBudgetStatus(wants.percentage, 30)}
              </Text>
            </View>
          </View>
          <View style={styles.budgetBarContainer}>
            <View style={styles.budgetBar}>
              <View 
                style={[
                  styles.budgetProgress, 
                  { 
                    width: `${Math.min((wants.percentage / 30) * 100, 100)}%`,
                    backgroundColor: getBudgetColor(wants.percentage, 30)
                  }
                ]} 
              />
            </View>
            <Text style={styles.budgetPercent}>{wants.percentage?.toFixed(0) || 0}%</Text>
          </View>
          <Text style={styles.budgetAmount}>{formatCurrency(wants.amount || 0)}</Text>
        </View>

        <View style={styles.budgetItem}>
          <View style={styles.budgetHeader}>
            <Text style={styles.budgetLabel}>Savings (Target: 20%)</Text>
            <View style={[styles.statusBadge, { backgroundColor: savings.percentage >= 20 ? colors.success + '20' : colors.warning + '20' }]}>
              <Text style={[styles.statusText, { color: savings.percentage >= 20 ? colors.success : colors.warning }]}>
                {savings.percentage >= 20 ? 'On Track' : 'Below Target'}
              </Text>
            </View>
          </View>
          <View style={styles.budgetBarContainer}>
            <View style={styles.budgetBar}>
              <View 
                style={[
                  styles.budgetProgress, 
                  { 
                    width: `${Math.min((savings.percentage / 20) * 100, 100)}%`,
                    backgroundColor: savings.percentage >= 20 ? colors.success : colors.warning
                  }
                ]} 
              />
            </View>
            <Text style={styles.budgetPercent}>{savings.percentage?.toFixed(0) || 0}%</Text>
          </View>
          <Text style={styles.budgetAmount}>{formatCurrency(savings.amount || 0)}</Text>
        </View>
      </Card>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.income + '15' }]}
            onPress={() => navigation.navigate('Income')}
          >
            <Text style={styles.actionIcon}>💰</Text>
            <Text style={styles.actionText}>Add Income</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.expense + '15' }]}
            onPress={() => navigation.navigate('Expenses')}
          >
            <Text style={styles.actionIcon}>💳</Text>
            <Text style={styles.actionText}>Add Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#FF6B35' + '20' }]}
            onPress={() => navigation.navigate('LoanApplication')}
          >
            <Text style={styles.actionIcon}>📝</Text>
            <Text style={styles.actionText}>Apply for Loan</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.success + '15' }]}
            onPress={() => navigation.navigate('Credit')}
          >
            <Text style={styles.actionIcon}>📈</Text>
            <Text style={styles.actionText}>Credit Health</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.warning + '15' }]}
            onPress={() => navigation.navigate('AIAdvice')}
          >
            <Text style={styles.actionIcon}>🤖</Text>
            <Text style={styles.actionText}>AI Advice</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.secondary + '15' }]}
            onPress={() => navigation.navigate('Savings')}
          >
            <Text style={styles.actionIcon}>🎯</Text>
            <Text style={styles.actionText}>Savings Goals</Text>
          </TouchableOpacity>
        </View>
      </View>

      {savingsGoals.length > 0 && (
        <Card style={styles.savingsCard}>
          <View style={styles.savingsHeader}>
            <Text style={styles.savingsTitle}>Savings Goals</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Savings')}>
              <Text style={styles.viewAllLink}>View All →</Text>
            </TouchableOpacity>
          </View>
          {savingsGoals.map((goal, index) => (
            <View key={goal._id || index} style={styles.goalItem}>
              <View style={styles.goalHeader}>
                <Text style={styles.goalIcon}>
                  {goal.category?.includes('EMERGENCY') ? '🆘' :
                   goal.category?.includes('RETIREMENT') ? '👴' :
                   goal.category?.includes('HOME') ? '🏠' :
                   goal.category?.includes('VACATION') ? '✈️' : '🎯'}
                </Text>
                <View style={styles.goalInfo}>
                  <Text style={styles.goalName} numberOfLines={1}>{goal.name}</Text>
                  <Text style={styles.goalProgress}>
                    {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
                  </Text>
                </View>
                <Text style={styles.goalPercent}>{(goal.progress || 0).toFixed(0)}%</Text>
              </View>
              <View style={styles.goalProgressBar}>
                <View 
                  style={[
                    styles.goalProgressFill, 
                    { width: `${Math.min(goal.progress || 0, 100)}%` }
                  ]} 
                />
              </View>
            </View>
          ))}
        </Card>
      )}

      {alerts.length > 0 && (
        <Card title="Alerts & Reminders" style={styles.alertsCard}>
          {alerts.slice(0, 5).map((alert, index) => (
            <View 
              key={index} 
              style={[
                styles.alertItem, 
                alert.severity === 'critical' && styles.alertCritical,
                alert.severity === 'warning' && styles.alertWarning,
                alert.severity === 'info' && styles.alertInfo
              ]}
            >
              <Text style={styles.alertIcon}>
                {alert.severity === 'critical' ? '🚨' : 
                 alert.severity === 'warning' ? '⚠️' : 
                 alert.type === 'bill' ? '📅' :
                 alert.type === 'tip' ? '💡' : 'ℹ️'}
              </Text>
              <View style={styles.alertContent}>
                <Text style={styles.alertMessage}>{alert.message}</Text>
                {alert.suggestion && (
                  <Text style={styles.alertSuggestion}>{alert.suggestion}</Text>
                )}
              </View>
            </View>
          ))}
        </Card>
      )}

      {alerts.length === 0 && (
        <Card style={styles.noAlertsCard}>
          <Text style={styles.noAlertsIcon}>✅</Text>
          <Text style={styles.noAlertsText}>You're all caught up!</Text>
          <Text style={styles.noAlertsSubtext}>No alerts or reminders at this time.</Text>
        </Card>
      )}

      <View style={styles.aiTipCard}>
        <TouchableOpacity 
          style={styles.aiTipContent}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.aiTipIcon}>🤖</Text>
          <View style={styles.aiTipText}>
            <Text style={styles.aiTipTitle}>Get AI Financial Advice</Text>
            <Text style={styles.aiTipSubtitle}>Personalized tips based on your spending</Text>
          </View>
          <Text style={styles.aiTipArrow}>→</Text>
        </TouchableOpacity>
      </View>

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg
  },
  greeting: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary
  },
  subGreeting: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: theme.borderRadius.md,
    paddingVertical: 6,
    paddingHorizontal: 8,
    ...theme.shadow.sm
  },
  monthArrow: {
    padding: 4
  },
  arrowText: {
    fontSize: 10,
    color: colors.primary
  },
  monthText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.primary,
    marginHorizontal: 8
  },
  summaryCards: {
    marginBottom: theme.spacing.md
  },
  summaryRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.md
  },
  incomeCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.income
  },
  expenseCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.expense
  },
  cardIcon: {
    fontSize: 28,
    marginBottom: theme.spacing.xs
  },
  cardLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginBottom: 4
  },
  cardValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold
  },
  netCashflowCard: {
    backgroundColor: colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadow.sm
  },
  netCashflowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  netCashflowLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  netCashflowValue: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold
  },
  savingsRateContainer: {
    alignItems: 'flex-end',
    backgroundColor: colors.primary + '10',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md
  },
  savingsRateValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: colors.primary
  },
  savingsRateLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  budgetCard: {
    marginBottom: theme.spacing.md
  },
  budgetItem: {
    marginBottom: theme.spacing.md
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  budgetLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm
  },
  statusText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold
  },
  budgetBarContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  budgetBar: {
    flex: 1,
    height: 10,
    backgroundColor: colors.divider,
    borderRadius: 5,
    marginRight: theme.spacing.sm,
    overflow: 'hidden',
    position: 'relative'
  },
  budgetProgress: {
    height: '100%',
    borderRadius: 5
  },
  targetMarker: {
    position: 'absolute',
    top: -2,
    width: 2,
    height: 14,
    backgroundColor: colors.textSecondary
  },
  budgetPercent: {
    width: 40,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    textAlign: 'right',
    color: colors.textPrimary
  },
  budgetAmount: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 4
  },
  quickActions: {
    marginBottom: theme.spacing.md
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.sm
  },
  actionButtons: {
    flexDirection: 'row',
    gap: theme.spacing.sm
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4
  },
  actionText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  savingsCard: {
    marginBottom: theme.spacing.md
  },
  savingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md
  },
  savingsTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  viewAllLink: {
    fontSize: theme.fontSize.sm,
    color: colors.primary,
    fontWeight: theme.fontWeight.medium
  },
  goalItem: {
    marginBottom: theme.spacing.md
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6
  },
  goalIcon: {
    fontSize: 20,
    marginRight: theme.spacing.sm
  },
  goalInfo: {
    flex: 1
  },
  goalName: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  goalProgress: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  goalPercent: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: colors.savings
  },
  goalProgressBar: {
    height: 6,
    backgroundColor: colors.divider,
    borderRadius: 3,
    overflow: 'hidden'
  },
  goalProgressFill: {
    height: '100%',
    backgroundColor: colors.savings,
    borderRadius: 3
  },
  alertsCard: {
    marginBottom: theme.spacing.md
  },
  alertItem: {
    flexDirection: 'row',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.xs,
    backgroundColor: colors.info + '10'
  },
  alertCritical: {
    backgroundColor: colors.error + '15',
    borderLeftWidth: 3,
    borderLeftColor: colors.error
  },
  alertWarning: {
    backgroundColor: colors.warning + '15',
    borderLeftWidth: 3,
    borderLeftColor: colors.warning
  },
  alertInfo: {
    backgroundColor: colors.info + '10',
    borderLeftWidth: 3,
    borderLeftColor: colors.info
  },
  alertIcon: {
    fontSize: 18,
    marginRight: theme.spacing.sm
  },
  alertContent: {
    flex: 1
  },
  alertMessage: {
    fontSize: theme.fontSize.sm,
    color: colors.textPrimary,
    fontWeight: theme.fontWeight.medium
  },
  alertSuggestion: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2
  },
  noAlertsCard: {
    alignItems: 'center',
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md
  },
  noAlertsIcon: {
    fontSize: 32,
    marginBottom: theme.spacing.sm
  },
  noAlertsText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  noAlertsSubtext: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 4
  },
  aiTipCard: {
    backgroundColor: colors.primary,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadow.md
  },
  aiTipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md
  },
  aiTipIcon: {
    fontSize: 32,
    marginRight: theme.spacing.md
  },
  aiTipText: {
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
    opacity: 0.8,
    marginTop: 2
  },
  aiTipArrow: {
    fontSize: theme.fontSize.xl,
    color: colors.textWhite
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
