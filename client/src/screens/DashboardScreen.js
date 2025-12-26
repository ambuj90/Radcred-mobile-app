import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card, StatCard } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { formatMonthYear } from '../utils/formatDate';
import { useAuth } from '../context/AuthContext';
import { expenseApi } from '../api/expenseApi';
import { savingsApi } from '../api/savingsApi';
import { creditApi } from '../api/creditApi';

export const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({
    cashflow: null,
    budgetAnalysis: null,
    alerts: [],
    savingsSummary: null,
    debtSummary: null
  });

  const loadDashboard = async () => {
    try {
      const [cashflow, budgetAnalysis, alerts, savingsSummary, debtSummary] = await Promise.all([
        expenseApi.getCashflow().catch(() => null),
        expenseApi.getBudgetAnalysis().catch(() => null),
        expenseApi.getAlerts().catch(() => ({ alerts: [] })),
        savingsApi.getSummary().catch(() => null),
        creditApi.getDebtSummary().catch(() => null)
      ]);

      setData({
        cashflow,
        budgetAnalysis,
        alerts: alerts?.alerts || [],
        savingsSummary: savingsSummary?.summary,
        debtSummary: debtSummary?.summary
      });
    } catch (error) {
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading dashboard..." />;
  }

  const { cashflow, budgetAnalysis, alerts, savingsSummary, debtSummary } = data;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.firstName || 'User'}!</Text>
        <Text style={styles.date}>{formatMonthYear(new Date())}</Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard
          label="Income"
          value={formatCurrency(cashflow?.income || 0)}
          color={colors.income}
          icon="💰"
        />
        <StatCard
          label="Expenses"
          value={formatCurrency(cashflow?.expenses || 0)}
          color={colors.expense}
          icon="💳"
        />
      </View>

      <Card style={styles.netCard}>
        <View style={styles.netRow}>
          <View>
            <Text style={styles.netLabel}>Net Cash Flow</Text>
            <Text style={[
              styles.netValue,
              { color: (cashflow?.netCashflow || 0) >= 0 ? colors.success : colors.error }
            ]}>
              {formatCurrency(cashflow?.netCashflow || 0)}
            </Text>
          </View>
          <View style={styles.savingsRate}>
            <Text style={styles.rateValue}>{cashflow?.savingsRate?.toFixed(1) || 0}%</Text>
            <Text style={styles.rateLabel}>Savings Rate</Text>
          </View>
        </View>
      </Card>

      {alerts.length > 0 && (
        <Card title="Alerts" style={styles.alertsCard}>
          {alerts.slice(0, 3).map((alert, index) => (
            <View key={index} style={[styles.alert, styles[`alert${alert.severity}`]]}>
              <Text style={styles.alertIcon}>
                {alert.severity === 'critical' ? '🚨' : alert.severity === 'warning' ? '⚠️' : 'ℹ️'}
              </Text>
              <View style={styles.alertContent}>
                <Text style={styles.alertMessage}>{alert.message}</Text>
                <Text style={styles.alertSuggestion}>{alert.suggestion}</Text>
              </View>
            </View>
          ))}
        </Card>
      )}

      {budgetAnalysis && (
        <Card title="50/30/20 Budget" style={styles.budgetCard}>
          <View style={styles.budgetItem}>
            <Text style={styles.budgetLabel}>Needs (50%)</Text>
            <View style={styles.budgetBar}>
              <View style={[styles.budgetProgress, { width: `${Math.min(budgetAnalysis.needs?.percentage || 0, 100)}%`, backgroundColor: colors.primary }]} />
            </View>
            <Text style={styles.budgetPercent}>{budgetAnalysis.needs?.percentage?.toFixed(0) || 0}%</Text>
          </View>
          <View style={styles.budgetItem}>
            <Text style={styles.budgetLabel}>Wants (30%)</Text>
            <View style={styles.budgetBar}>
              <View style={[styles.budgetProgress, { width: `${Math.min(budgetAnalysis.wants?.percentage || 0, 100)}%`, backgroundColor: colors.accent }]} />
            </View>
            <Text style={styles.budgetPercent}>{budgetAnalysis.wants?.percentage?.toFixed(0) || 0}%</Text>
          </View>
          <View style={styles.budgetItem}>
            <Text style={styles.budgetLabel}>Savings (20%)</Text>
            <View style={styles.budgetBar}>
              <View style={[styles.budgetProgress, { width: `${Math.min(budgetAnalysis.savings?.percentage || 0, 100)}%`, backgroundColor: colors.success }]} />
            </View>
            <Text style={styles.budgetPercent}>{budgetAnalysis.savings?.percentage?.toFixed(0) || 0}%</Text>
          </View>
        </Card>
      )}

      <View style={styles.quickActions}>
        <Button title="Add Income" icon="💰" variant="secondary" onPress={() => navigation.navigate('Income')} style={styles.actionButton} />
        <Button title="Add Expense" icon="💳" variant="secondary" onPress={() => navigation.navigate('Expenses')} style={styles.actionButton} />
      </View>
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
    marginBottom: theme.spacing.md
  },
  greeting: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary
  },
  date: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginTop: 4
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md
  },
  netCard: {
    marginBottom: theme.spacing.md
  },
  netRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  netLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  netValue: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold
  },
  savingsRate: {
    alignItems: 'flex-end'
  },
  rateValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: colors.primary
  },
  rateLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  alertsCard: {
    marginBottom: theme.spacing.md
  },
  alert: {
    flexDirection: 'row',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.xs
  },
  alertcritical: {
    backgroundColor: colors.error + '15'
  },
  alertwarning: {
    backgroundColor: colors.warning + '15'
  },
  alertinfo: {
    backgroundColor: colors.info + '15'
  },
  alertIcon: {
    fontSize: 20,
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
  budgetCard: {
    marginBottom: theme.spacing.md
  },
  budgetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm
  },
  budgetLabel: {
    width: 100,
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  budgetBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.divider,
    borderRadius: 4,
    marginHorizontal: theme.spacing.sm,
    overflow: 'hidden'
  },
  budgetProgress: {
    height: '100%',
    borderRadius: 4
  },
  budgetPercent: {
    width: 40,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    textAlign: 'right'
  },
  quickActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm
  },
  actionButton: {
    flex: 1
  }
});
