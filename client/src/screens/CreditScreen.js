import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { creditApi } from '../api/creditApi';

const DEBT_ICONS = {
  CREDIT_CARD: '💳',
  MORTGAGE: '🏠',
  AUTO_LOAN: '🚗',
  STUDENT_LOAN: '🎓',
  PERSONAL_LOAN: '💵',
  MEDICAL_DEBT: '🏥',
  HOME_EQUITY: '🏘️',
  OTHER: '📋'
};

export const CreditScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({
    riskScore: null,
    dti: null,
    utilization: null,
    guidance: null,
    debts: []
  });

  const loadData = useCallback(async () => {
    try {
      const [riskScore, dti, utilization, guidance, debtsData] = await Promise.all([
        creditApi.getRiskScore().catch(() => null),
        creditApi.getDTI().catch(() => null),
        creditApi.getUtilization().catch(() => null),
        creditApi.getGuidance().catch(() => null),
        creditApi.getDebts().catch(() => ({ debts: [] }))
      ]);

      setData({ 
        riskScore, 
        dti, 
        utilization, 
        guidance, 
        debts: debtsData?.debts || [] 
      });
    } catch (error) {
      console.error('Load credit error:', error);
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

  const getRiskColor = (band) => {
    const colorMap = {
      LOW: colors.success,
      MEDIUM: colors.warning,
      ELEVATED: colors.accent,
      HIGH: colors.error
    };
    return colorMap[band] || colors.textSecondary;
  };

  const getRiskGaugeRotation = (score) => {
    const normalizedScore = Math.max(0, Math.min(100, score || 0));
    return (normalizedScore / 100) * 180 - 90;
  };

  const handleDeleteDebt = (debt) => {
    Alert.alert(
      'Delete Debt',
      `Are you sure you want to delete "${debt.lenderName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await creditApi.deleteDebt(debt._id);
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete debt');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading credit health..." />;
  }

  const { riskScore, dti, utilization, guidance, debts } = data;
  const score = riskScore?.score || 0;
  const riskBand = riskScore?.riskBand || 'UNKNOWN';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
    >
      <Card style={styles.scoreCard}>
        <Text style={styles.scoreTitle}>Credit Health Score</Text>
        
        <View style={styles.gaugeContainer}>
          <View style={styles.gaugeBackground}>
            <View style={styles.gaugeTrack}>
              <View style={[styles.gaugeSection, styles.gaugeLow]} />
              <View style={[styles.gaugeSection, styles.gaugeMedium]} />
              <View style={[styles.gaugeSection, styles.gaugeElevated]} />
              <View style={[styles.gaugeSection, styles.gaugeHigh]} />
            </View>
          </View>
          <View style={styles.gaugeCenter}>
            <Text style={[styles.scoreValue, { color: getRiskColor(riskBand) }]}>{score}</Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>
        </View>

        <View style={[styles.riskBadge, { backgroundColor: getRiskColor(riskBand) }]}>
          <Text style={styles.riskBadgeText}>{riskBand} RISK</Text>
        </View>

        {riskScore?.ficoEstimate && (
          <Text style={styles.ficoEstimate}>
            Estimated FICO Range: {riskScore.ficoEstimate}
          </Text>
        )}

        <TouchableOpacity 
          style={styles.updateHabitsButton}
          onPress={() => navigation.navigate('CreditHabits')}
        >
          <Text style={styles.updateHabitsText}>Update Credit Habits</Text>
        </TouchableOpacity>
      </Card>

      <View style={styles.metricsRow}>
        <Card style={styles.metricCard}>
          <Text style={styles.metricLabel}>DTI Ratio</Text>
          <Text style={[
            styles.metricValue, 
            { color: (dti?.dti || 0) > 36 ? colors.error : (dti?.dti || 0) > 28 ? colors.warning : colors.success }
          ]}>
            {dti?.dti?.toFixed(1) || 0}%
          </Text>
          <Text style={styles.metricStatus}>{dti?.status || 'Unknown'}</Text>
          <View style={styles.metricBar}>
            <View style={[
              styles.metricBarFill, 
              { 
                width: `${Math.min((dti?.dti || 0) / 50 * 100, 100)}%`,
                backgroundColor: (dti?.dti || 0) > 36 ? colors.error : (dti?.dti || 0) > 28 ? colors.warning : colors.success
              }
            ]} />
          </View>
        </Card>

        <Card style={styles.metricCard}>
          <Text style={styles.metricLabel}>Credit Utilization</Text>
          <Text style={[
            styles.metricValue, 
            { color: (utilization?.utilization || 0) > 30 ? colors.warning : colors.success }
          ]}>
            {utilization?.utilization?.toFixed(1) || 0}%
          </Text>
          <Text style={styles.metricStatus}>{utilization?.status || 'Unknown'}</Text>
          <View style={styles.metricBar}>
            <View style={[
              styles.metricBarFill, 
              { 
                width: `${Math.min(utilization?.utilization || 0, 100)}%`,
                backgroundColor: (utilization?.utilization || 0) > 30 ? colors.warning : colors.success
              }
            ]} />
          </View>
        </Card>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your Debts</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddDebt')}>
          <Text style={styles.addLink}>+ Add Debt</Text>
        </TouchableOpacity>
      </View>

      {debts.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>💳</Text>
          <Text style={styles.emptyTitle}>No debts tracked</Text>
          <Text style={styles.emptySubtitle}>Add your debts to get accurate DTI and credit utilization</Text>
        </Card>
      ) : (
        debts.map((debt) => (
          <TouchableOpacity
            key={debt._id}
            onPress={() => {
              Alert.alert(
                debt.lenderName,
                `Type: ${debt.debtType?.replace(/_/g, ' ')}\n` +
                `Balance: ${formatCurrency(debt.currentBalance)}\n` +
                `APR: ${debt.interestRate}%\n` +
                `Min Payment: ${formatCurrency(debt.minimumPayment)}\n` +
                `Due Day: ${debt.dueDay || 'Not set'}`,
                [
                  { text: 'Close' },
                  { text: 'Delete', style: 'destructive', onPress: () => handleDeleteDebt(debt) }
                ]
              );
            }}
          >
            <Card style={styles.debtCard}>
              <View style={styles.debtRow}>
                <View style={styles.debtIconContainer}>
                  <Text style={styles.debtIcon}>{DEBT_ICONS[debt.debtType] || '📋'}</Text>
                </View>
                <View style={styles.debtInfo}>
                  <Text style={styles.debtLender}>{debt.lenderName}</Text>
                  <Text style={styles.debtType}>{debt.debtType?.replace(/_/g, ' ')}</Text>
                </View>
                <View style={styles.debtAmounts}>
                  <Text style={styles.debtBalance}>{formatCurrency(debt.currentBalance)}</Text>
                  <Text style={styles.debtApr}>{debt.interestRate}% APR</Text>
                </View>
              </View>
              {debt.creditLimit && (
                <View style={styles.debtUtilization}>
                  <View style={styles.utilizationBar}>
                    <View 
                      style={[
                        styles.utilizationFill, 
                        { 
                          width: `${Math.min((debt.currentBalance / debt.creditLimit) * 100, 100)}%`,
                          backgroundColor: (debt.currentBalance / debt.creditLimit) > 0.3 ? colors.warning : colors.success
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.utilizationText}>
                    {((debt.currentBalance / debt.creditLimit) * 100).toFixed(0)}% of {formatCurrency(debt.creditLimit)}
                  </Text>
                </View>
              )}
            </Card>
          </TouchableOpacity>
        ))
      )}

      {guidance && (
        <Card title="Credit Guidance" style={styles.guidanceCard}>
          <Text style={styles.guidanceSection}>DO's:</Text>
          {(guidance.dos || []).slice(0, 4).map((item, index) => (
            <View key={index} style={styles.guidanceItem}>
              <Text style={styles.guidanceIcon}>✅</Text>
              <Text style={styles.guidanceText}>{item}</Text>
            </View>
          ))}

          <Text style={[styles.guidanceSection, { marginTop: theme.spacing.md }]}>DON'Ts:</Text>
          {(guidance.donts || []).slice(0, 4).map((item, index) => (
            <View key={index} style={styles.guidanceItem}>
              <Text style={styles.guidanceIcon}>❌</Text>
              <Text style={styles.guidanceText}>{item}</Text>
            </View>
          ))}
        </Card>
      )}

      <TouchableOpacity
        style={styles.aiButton}
        onPress={() => navigation.navigate('Profile')}
      >
        <Text style={styles.aiButtonIcon}>🤖</Text>
        <View style={styles.aiButtonContent}>
          <Text style={styles.aiButtonTitle}>Get AI Credit Advice</Text>
          <Text style={styles.aiButtonSubtitle}>Personalized recommendations for your situation</Text>
        </View>
        <Text style={styles.aiButtonArrow}>→</Text>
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
  scoreCard: {
    alignItems: 'center',
    marginBottom: theme.spacing.md
  },
  scoreTitle: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  gaugeContainer: {
    width: 200,
    height: 120,
    marginTop: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  gaugeBackground: {
    position: 'absolute',
    top: 0,
    width: 200,
    height: 100,
    overflow: 'hidden'
  },
  gaugeTrack: {
    width: 200,
    height: 200,
    borderRadius: 100,
    overflow: 'hidden',
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  gaugeSection: {
    width: '25%',
    height: '50%'
  },
  gaugeLow: {
    backgroundColor: colors.success
  },
  gaugeMedium: {
    backgroundColor: colors.warning
  },
  gaugeElevated: {
    backgroundColor: colors.accent
  },
  gaugeHigh: {
    backgroundColor: colors.error
  },
  gaugeCenter: {
    flexDirection: 'row',
    alignItems: 'baseline'
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: theme.fontWeight.bold
  },
  scoreMax: {
    fontSize: theme.fontSize.lg,
    color: colors.textSecondary
  },
  riskBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.round,
    marginTop: theme.spacing.sm
  },
  riskBadgeText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: colors.textWhite
  },
  ficoEstimate: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginTop: theme.spacing.sm
  },
  updateHabitsButton: {
    marginTop: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: colors.primary + '15',
    borderRadius: theme.borderRadius.md
  },
  updateHabitsText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.primary
  },
  metricsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md
  },
  metricCard: {
    flex: 1,
    alignItems: 'center'
  },
  metricLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  metricValue: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    marginVertical: 4
  },
  metricStatus: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    textTransform: 'uppercase'
  },
  metricBar: {
    width: '100%',
    height: 4,
    backgroundColor: colors.divider,
    borderRadius: 2,
    marginTop: theme.spacing.sm,
    overflow: 'hidden'
  },
  metricBarFill: {
    height: '100%',
    borderRadius: 2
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
    color: colors.primary,
    fontWeight: theme.fontWeight.medium
  },
  emptyCard: {
    alignItems: 'center',
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: theme.spacing.sm
  },
  emptyTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  emptySubtitle: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4
  },
  debtCard: {
    marginBottom: theme.spacing.sm
  },
  debtRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  debtIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center'
  },
  debtIcon: {
    fontSize: 22
  },
  debtInfo: {
    flex: 1,
    marginLeft: theme.spacing.sm
  },
  debtLender: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  debtType: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    textTransform: 'capitalize'
  },
  debtAmounts: {
    alignItems: 'flex-end'
  },
  debtBalance: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.expense
  },
  debtApr: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  debtUtilization: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider
  },
  utilizationBar: {
    height: 4,
    backgroundColor: colors.divider,
    borderRadius: 2,
    overflow: 'hidden'
  },
  utilizationFill: {
    height: '100%',
    borderRadius: 2
  },
  utilizationText: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 4
  },
  guidanceCard: {
    marginBottom: theme.spacing.md
  },
  guidanceSection: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.xs
  },
  guidanceItem: {
    flexDirection: 'row',
    marginBottom: theme.spacing.xs
  },
  guidanceIcon: {
    marginRight: theme.spacing.sm
  },
  guidanceText: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadow.md
  },
  aiButtonIcon: {
    fontSize: 32,
    marginRight: theme.spacing.md
  },
  aiButtonContent: {
    flex: 1
  },
  aiButtonTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textWhite
  },
  aiButtonSubtitle: {
    fontSize: theme.fontSize.xs,
    color: colors.textWhite,
    opacity: 0.8
  },
  aiButtonArrow: {
    fontSize: theme.fontSize.xl,
    color: colors.textWhite
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
