import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { creditApi } from '../api/creditApi';

export const CreditScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({
    riskScore: null,
    dti: null,
    utilization: null,
    guidance: null,
    debtSummary: null
  });

  const loadData = async () => {
    try {
      const [riskScore, dti, utilization, guidance, debtSummary] = await Promise.all([
        creditApi.getRiskScore().catch(() => null),
        creditApi.getDTI().catch(() => null),
        creditApi.getUtilization().catch(() => null),
        creditApi.getGuidance().catch(() => null),
        creditApi.getDebtSummary().catch(() => null)
      ]);

      setData({ riskScore, dti, utilization, guidance, debtSummary: debtSummary?.summary });
    } catch (error) {
      console.error('Load credit error:', error);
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

  const getRiskColor = (band) => {
    const colorMap = {
      LOW: colors.success,
      MEDIUM: colors.warning,
      ELEVATED: colors.accent,
      HIGH: colors.error
    };
    return colorMap[band] || colors.textSecondary;
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading credit health..." />;
  }

  const { riskScore, dti, utilization, guidance, debtSummary } = data;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {riskScore && (
        <Card style={[styles.scoreCard, { borderLeftColor: getRiskColor(riskScore.riskBand) }]}>
          <View style={styles.scoreHeader}>
            <View>
              <Text style={styles.scoreLabel}>Credit Health Score</Text>
              <Text style={[styles.scoreValue, { color: getRiskColor(riskScore.riskBand) }]}>
                {riskScore.score}/100
              </Text>
            </View>
            <View style={[styles.riskBadge, { backgroundColor: getRiskColor(riskScore.riskBand) }]}>
              <Text style={styles.riskBadgeText}>{riskScore.riskBand} RISK</Text>
            </View>
          </View>
          <Text style={styles.ficoEstimate}>FICO Estimate: {riskScore.ficoEstimate}</Text>

          <View style={styles.factorsSection}>
            <Text style={styles.factorsTitle}>Score Factors</Text>
            {riskScore.factors?.map((factor, index) => (
              <View key={index} style={styles.factorRow}>
                <Text style={styles.factorName}>{factor.factor}</Text>
                <View style={styles.factorBarContainer}>
                  <View style={styles.factorBar}>
                    <View style={[styles.factorFill, { width: `${(factor.score / factor.maxScore) * 100}%` }]} />
                  </View>
                  <Text style={styles.factorScore}>{factor.score}/{factor.maxScore}</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>
      )}

      <View style={styles.metricsRow}>
        {dti && (
          <Card style={styles.metricCard}>
            <Text style={styles.metricLabel}>DTI Ratio</Text>
            <Text style={[styles.metricValue, { color: dti.dti > 36 ? colors.error : colors.success }]}>
              {dti.dti}%
            </Text>
            <Text style={styles.metricStatus}>{dti.status}</Text>
          </Card>
        )}

        {utilization && (
          <Card style={styles.metricCard}>
            <Text style={styles.metricLabel}>Credit Utilization</Text>
            <Text style={[styles.metricValue, { color: utilization.utilization > 30 ? colors.warning : colors.success }]}>
              {utilization.utilization}%
            </Text>
            <Text style={styles.metricStatus}>{utilization.status}</Text>
          </Card>
        )}
      </View>

      {debtSummary && (
        <Card title="Debt Overview" style={styles.debtCard}>
          <View style={styles.debtRow}>
            <Text style={styles.debtLabel}>Total Debt</Text>
            <Text style={styles.debtValue}>{formatCurrency(debtSummary.totalDebt)}</Text>
          </View>
          <View style={styles.debtRow}>
            <Text style={styles.debtLabel}>Monthly Payments</Text>
            <Text style={styles.debtValue}>{formatCurrency(debtSummary.totalMonthlyPayments)}</Text>
          </View>
          <View style={styles.debtRow}>
            <Text style={styles.debtLabel}>Number of Debts</Text>
            <Text style={styles.debtValue}>{debtSummary.debtCount}</Text>
          </View>
          {debtSummary.highestInterestDebt && (
            <View style={styles.highestInterest}>
              <Text style={styles.highestInterestLabel}>Highest Interest:</Text>
              <Text style={styles.highestInterestValue}>
                {debtSummary.highestInterestDebt.lenderName} at {debtSummary.highestInterestDebt.interestRate}% APR
              </Text>
            </View>
          )}
        </Card>
      )}

      {guidance && (
        <Card title="Recommendations" style={styles.guidanceCard}>
          <Text style={styles.sectionTitle}>Do's:</Text>
          {guidance.dos?.slice(0, 3).map((item, index) => (
            <View key={index} style={styles.guidanceItem}>
              <Text style={styles.guidanceIcon}>✅</Text>
              <Text style={styles.guidanceText}>{item}</Text>
            </View>
          ))}

          <Text style={[styles.sectionTitle, { marginTop: theme.spacing.md }]}>Don'ts:</Text>
          {guidance.donts?.slice(0, 3).map((item, index) => (
            <View key={index} style={styles.guidanceItem}>
              <Text style={styles.guidanceIcon}>❌</Text>
              <Text style={styles.guidanceText}>{item}</Text>
            </View>
          ))}
        </Card>
      )}

      <Button
        title="Get AI Credit Advice"
        icon="🤖"
        onPress={() => {}}
        style={styles.aiButton}
      />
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
    marginBottom: theme.spacing.md,
    borderLeftWidth: 4
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  scoreLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: theme.fontWeight.bold
  },
  riskBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm
  },
  riskBadgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: colors.textWhite
  },
  ficoEstimate: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginTop: theme.spacing.xs
  },
  factorsSection: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider
  },
  factorsTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.sm
  },
  factorRow: {
    marginBottom: theme.spacing.sm
  },
  factorName: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 4
  },
  factorBarContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  factorBar: {
    flex: 1,
    height: 6,
    backgroundColor: colors.divider,
    borderRadius: 3,
    marginRight: theme.spacing.sm,
    overflow: 'hidden'
  },
  factorFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3
  },
  factorScore: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    width: 35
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
    fontSize: theme.fontSize.sm,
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
  debtCard: {
    marginBottom: theme.spacing.md
  },
  debtRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  debtLabel: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary
  },
  debtValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  highestInterest: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.sm,
    backgroundColor: colors.error + '10',
    borderRadius: theme.borderRadius.sm
  },
  highestInterestLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.error
  },
  highestInterestValue: {
    fontSize: theme.fontSize.sm,
    color: colors.textPrimary,
    fontWeight: theme.fontWeight.medium
  },
  guidanceCard: {
    marginBottom: theme.spacing.md
  },
  sectionTitle: {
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
    marginBottom: theme.spacing.lg
  }
});
