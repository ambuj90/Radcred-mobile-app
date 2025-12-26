import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { CurrencyInput } from '../components/CurrencyInput';
import { formatCurrency } from '../utils/formatCurrency';
import { loanApi } from '../api/loanApi';

export const LoansScreen = ({ navigation }) => {
  const [amount, setAmount] = useState(10000);
  const [rate, setRate] = useState('7');
  const [term, setTerm] = useState('60');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculateEMI = async () => {
    if (!amount || !rate || !term) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const data = await loanApi.calculateEMI(amount, parseFloat(rate), parseInt(term));
      setResult(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to calculate EMI');
    } finally {
      setLoading(false);
    }
  };

  const presetTerms = [12, 24, 36, 48, 60, 72];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card title="Loan Calculator" subtitle="Calculate your monthly payments">
        <CurrencyInput
          label="Loan Amount"
          value={amount}
          onChangeValue={setAmount}
        />

        <Input
          label="Interest Rate (APR %)"
          value={rate}
          onChangeText={setRate}
          keyboardType="decimal-pad"
          placeholder="7.0"
        />

        <Text style={styles.termLabel}>Loan Term (Months)</Text>
        <View style={styles.termButtons}>
          {presetTerms.map((t) => (
            <Button
              key={t}
              title={`${t}`}
              variant={term === String(t) ? 'primary' : 'outline'}
              size="small"
              onPress={() => setTerm(String(t))}
              style={styles.termButton}
            />
          ))}
        </View>

        <Input
          label="Or enter custom term"
          value={term}
          onChangeText={setTerm}
          keyboardType="number-pad"
          placeholder="60"
        />

        <Button
          title="Calculate"
          onPress={calculateEMI}
          loading={loading}
          style={styles.calculateButton}
        />
      </Card>

      {result && (
        <Card title="Calculation Results" style={styles.resultCard}>
          <View style={styles.resultRow}>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Monthly Payment</Text>
              <Text style={styles.resultValue}>{formatCurrency(result.emi)}</Text>
            </View>
          </View>

          <View style={styles.resultRow}>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Total Payment</Text>
              <Text style={styles.resultSecondary}>{formatCurrency(result.totalPayment)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Total Interest</Text>
              <Text style={[styles.resultSecondary, { color: colors.error }]}>
                {formatCurrency(result.totalInterest)}
              </Text>
            </View>
          </View>

          <View style={styles.breakdown}>
            <Text style={styles.breakdownTitle}>Payment Breakdown</Text>
            <View style={styles.breakdownBar}>
              <View
                style={[
                  styles.breakdownPrincipal,
                  { flex: amount / result.totalPayment }
                ]}
              />
              <View
                style={[
                  styles.breakdownInterest,
                  { flex: result.totalInterest / result.totalPayment }
                ]}
              />
            </View>
            <View style={styles.breakdownLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
                <Text style={styles.legendText}>Principal</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.error }]} />
                <Text style={styles.legendText}>Interest</Text>
              </View>
            </View>
          </View>
        </Card>
      )}

      <Card title="Quick Tips" style={styles.tipsCard}>
        <View style={styles.tip}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>A lower interest rate or shorter term means less total interest paid.</Text>
        </View>
        <View style={styles.tip}>
          <Text style={styles.tipIcon}>📊</Text>
          <Text style={styles.tipText}>Keep your DTI below 36% for the best loan terms.</Text>
        </View>
        <View style={styles.tip}>
          <Text style={styles.tipIcon}>🎯</Text>
          <Text style={styles.tipText}>Extra payments toward principal can save thousands in interest.</Text>
        </View>
      </Card>

      <Button
        title="Check My Affordability"
        variant="secondary"
        onPress={() => {}}
        style={styles.affordabilityButton}
      />

      <Button
        title="Get AI Loan Guidance"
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
  termLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: 6
  },
  termButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md
  },
  termButton: {
    minWidth: 50
  },
  calculateButton: {
    marginTop: theme.spacing.sm
  },
  resultCard: {
    marginTop: theme.spacing.md
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md
  },
  resultItem: {
    flex: 1
  },
  resultLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 4
  },
  resultValue: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.primary
  },
  resultSecondary: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  breakdown: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider
  },
  breakdownTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: theme.spacing.sm
  },
  breakdownBar: {
    flexDirection: 'row',
    height: 24,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden'
  },
  breakdownPrincipal: {
    backgroundColor: colors.primary
  },
  breakdownInterest: {
    backgroundColor: colors.error
  },
  breakdownLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.lg,
    marginTop: theme.spacing.sm
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6
  },
  legendText: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  tipsCard: {
    marginTop: theme.spacing.md
  },
  tip: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm
  },
  tipIcon: {
    fontSize: 16,
    marginRight: theme.spacing.sm
  },
  tipText: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  affordabilityButton: {
    marginTop: theme.spacing.md
  },
  aiButton: {
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.lg
  }
});
