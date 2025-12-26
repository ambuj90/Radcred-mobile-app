import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert, Modal, FlatList } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { CurrencyInput } from '../components/CurrencyInput';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { incomeApi } from '../api/incomeApi';
import { creditApi } from '../api/creditApi';

const LOAN_TERMS = [
  { value: 12, label: '12 mo' },
  { value: 24, label: '24 mo' },
  { value: 36, label: '36 mo' },
  { value: 48, label: '48 mo' },
  { value: 60, label: '60 mo' },
  { value: 72, label: '72 mo' }
];

const LOAN_PURPOSES = [
  { value: 'auto', label: 'Auto Loan' },
  { value: 'home', label: 'Home Purchase' },
  { value: 'refinance', label: 'Refinance' },
  { value: 'personal', label: 'Personal Loan' },
  { value: 'student', label: 'Student Loan' },
  { value: 'business', label: 'Business Loan' },
  { value: 'medical', label: 'Medical Expenses' },
  { value: 'debt_consolidation', label: 'Debt Consolidation' }
];

const LOAN_TYPES_INFO = [
  {
    name: 'Mortgage',
    icon: '🏠',
    rates: '6.5% - 8.0%',
    bestFor: 'Home purchases, typically 15-30 year terms',
    requirements: 'Credit score 620+, 3-20% down payment, stable income'
  },
  {
    name: 'Auto Loan',
    icon: '🚗',
    rates: '5.5% - 12.0%',
    bestFor: 'New or used vehicle purchases, 3-7 year terms',
    requirements: 'Credit score 550+, down payment optional, proof of income'
  },
  {
    name: 'Personal Loan',
    icon: '💵',
    rates: '8.0% - 25.0%',
    bestFor: 'Debt consolidation, home improvements, emergencies',
    requirements: 'Credit score 600+, steady income, low DTI'
  },
  {
    name: 'Student Loan',
    icon: '🎓',
    rates: '5.0% - 13.0%',
    bestFor: 'Education expenses, 10-25 year repayment',
    requirements: 'Enrollment in eligible school, may need cosigner'
  },
  {
    name: 'Home Equity (HELOC)',
    icon: '🏘️',
    rates: '7.0% - 10.0%',
    bestFor: 'Home improvements, large expenses using home equity',
    requirements: '15-20% home equity, credit score 680+, low DTI'
  },
  {
    name: 'SBA Business Loan',
    icon: '🏢',
    rates: '10.0% - 13.0%',
    bestFor: 'Small business startup or expansion',
    requirements: 'Business plan, 2+ years in business, good credit'
  }
];

export const LoansScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [affordability, setAffordability] = useState({
    monthlyIncome: 0,
    currentDTI: 0,
    currentDebtPayments: 0,
    availableForLoan: 0
  });

  const [calcInputs, setCalcInputs] = useState({
    loanAmount: 0,
    interestRate: '',
    term: 60
  });
  const [calcResults, setCalcResults] = useState(null);
  const [calculating, setCalculating] = useState(false);

  const [eligInputs, setEligInputs] = useState({
    purpose: '',
    amount: 0
  });
  const [eligResults, setEligResults] = useState(null);
  const [checkingElig, setCheckingElig] = useState(false);
  const [showPurposePicker, setShowPurposePicker] = useState(false);

  const [expandedLoanType, setExpandedLoanType] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [incomeSummary, dtiData] = await Promise.all([
        incomeApi.getSummary().catch(() => null),
        creditApi.getDTI().catch(() => null)
      ]);

      const monthlyIncome = incomeSummary?.summary?.totalMonthly || 0;
      const currentDTI = dtiData?.dti || 0;
      const currentDebtPayments = dtiData?.monthlyDebt || 0;
      
      const maxDTI = 36;
      const maxDebtPayment = (monthlyIncome * maxDTI) / 100;
      const availableForLoan = Math.max(0, maxDebtPayment - currentDebtPayments);

      setAffordability({
        monthlyIncome,
        currentDTI,
        currentDebtPayments,
        availableForLoan
      });
    } catch (error) {
      console.error('Load affordability error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const calculateLoan = () => {
    const { loanAmount, interestRate, term } = calcInputs;
    const principal = loanAmount;
    const rate = parseFloat(interestRate);

    if (!principal || principal <= 0) {
      Alert.alert('Error', 'Please enter a valid loan amount');
      return;
    }
    if (isNaN(rate) || rate < 0 || rate > 50) {
      Alert.alert('Error', 'Please enter a valid interest rate (0-50%)');
      return;
    }

    setCalculating(true);

    setTimeout(() => {
      const monthlyRate = rate / 100 / 12;
      let monthlyPayment;

      if (rate === 0) {
        monthlyPayment = principal / term;
      } else {
        monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, term)) / 
                         (Math.pow(1 + monthlyRate, term) - 1);
      }

      const totalPayment = monthlyPayment * term;
      const totalInterest = totalPayment - principal;

      const newDebtPayments = affordability.currentDebtPayments + monthlyPayment;
      const newDTI = affordability.monthlyIncome > 0 
        ? (newDebtPayments / affordability.monthlyIncome) * 100 
        : 0;

      setCalcResults({
        monthlyPayment,
        totalPayment,
        totalInterest,
        newDTI,
        affordable: monthlyPayment <= affordability.availableForLoan
      });
      setCalculating(false);
    }, 500);
  };

  const checkEligibility = () => {
    const { purpose, amount } = eligInputs;

    if (!purpose) {
      Alert.alert('Error', 'Please select a loan purpose');
      return;
    }
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please enter a desired amount');
      return;
    }

    setCheckingElig(true);

    setTimeout(() => {
      const { currentDTI, monthlyIncome, availableForLoan } = affordability;
      
      const estimatedRate = purpose === 'home' ? 7.0 : 
                           purpose === 'auto' ? 8.5 : 
                           purpose === 'student' ? 6.5 : 12.0;
      
      const maxMonthly = availableForLoan;
      const recommendedTerm = purpose === 'home' ? 360 : 
                              purpose === 'auto' ? 60 : 
                              purpose === 'student' ? 120 : 48;
      
      const monthlyRate = estimatedRate / 100 / 12;
      const maxLoanAmount = maxMonthly > 0 
        ? maxMonthly * (Math.pow(1 + monthlyRate, recommendedTerm) - 1) / 
          (monthlyRate * Math.pow(1 + monthlyRate, recommendedTerm))
        : 0;

      const eligible = amount <= maxLoanAmount && currentDTI < 43;
      const warnings = [];

      if (currentDTI > 36) {
        warnings.push('Your DTI is above 36%, which may limit options');
      }
      if (amount > maxLoanAmount * 0.8) {
        warnings.push('This amount is near your maximum affordability');
      }
      if (monthlyIncome < 3000) {
        warnings.push('Higher income may be needed for approval');
      }

      setEligResults({
        eligible,
        safeRange: `${formatCurrency(0)} - ${formatCurrency(Math.max(0, maxLoanAmount * 0.8))}`,
        recommendedTerm: recommendedTerm <= 72 ? `${recommendedTerm} months` : `${recommendedTerm / 12} years`,
        estimatedRateRange: `${(estimatedRate - 1.5).toFixed(1)}% - ${(estimatedRate + 2.5).toFixed(1)}%`,
        warnings
      });
      setCheckingElig(false);
    }, 800);
  };

  const getDTIStatus = (dti) => {
    if (dti <= 28) return { color: colors.success, label: 'Excellent' };
    if (dti <= 36) return { color: colors.warning, label: 'Good' };
    if (dti <= 43) return { color: colors.accent, label: 'Fair' };
    return { color: colors.error, label: 'High' };
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading loan info..." />;
  }

  const dtiStatus = getDTIStatus(affordability.currentDTI);
  const selectedPurpose = LOAN_PURPOSES.find(p => p.value === eligInputs.purpose);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
    >
      <TouchableOpacity 
        style={styles.applyLoanBanner}
        onPress={() => navigation.navigate('LoanApplication')}
      >
        <View style={styles.applyLoanContent}>
          <Text style={styles.applyLoanIcon}>🏦</Text>
          <View style={styles.applyLoanText}>
            <Text style={styles.applyLoanTitle}>Ready to Apply for a Loan?</Text>
            <Text style={styles.applyLoanSubtitle}>Get matched with the best offers for your profile</Text>
          </View>
          <Text style={styles.applyLoanArrow}>→</Text>
        </View>
      </TouchableOpacity>

      <Card style={styles.affordabilityCard}>
        <Text style={styles.sectionTitle}>Affordability Summary</Text>
        
        <View style={styles.affordabilityRow}>
          <View style={styles.affordabilityItem}>
            <Text style={styles.affordabilityLabel}>Monthly Income</Text>
            <Text style={styles.affordabilityValue}>{formatCurrency(affordability.monthlyIncome)}</Text>
          </View>
          <View style={styles.affordabilityItem}>
            <Text style={styles.affordabilityLabel}>Current DTI</Text>
            <Text style={[styles.affordabilityValue, { color: dtiStatus.color }]}>
              {affordability.currentDTI.toFixed(1)}%
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: dtiStatus.color + '20' }]}>
              <Text style={[styles.statusBadgeText, { color: dtiStatus.color }]}>
                {dtiStatus.label}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.availableSection}>
          <Text style={styles.availableLabel}>Available for New Loan Payment</Text>
          <Text style={[
            styles.availableValue,
            { color: affordability.availableForLoan > 0 ? colors.success : colors.error }
          ]}>
            {formatCurrency(affordability.availableForLoan)}/mo
          </Text>
          <Text style={styles.availableNote}>Based on 36% DTI limit</Text>
        </View>
      </Card>

      <Card style={styles.calculatorCard}>
        <Text style={styles.sectionTitle}>Loan Calculator</Text>

        <CurrencyInput
          label="Loan Amount"
          value={calcInputs.loanAmount}
          onChangeValue={(v) => setCalcInputs(prev => ({ ...prev, loanAmount: v }))}
        />

        <View style={styles.rateInput}>
          <Text style={styles.inputLabel}>Interest Rate (APR %)</Text>
          <Input
            value={calcInputs.interestRate}
            onChangeText={(v) => setCalcInputs(prev => ({ ...prev, interestRate: v.replace(/[^0-9.]/g, '') }))}
            placeholder="e.g., 7.5"
            keyboardType="decimal-pad"
          />
        </View>

        <Text style={styles.inputLabel}>Loan Term</Text>
        <View style={styles.termOptions}>
          {LOAN_TERMS.map(term => (
            <TouchableOpacity
              key={term.value}
              style={[
                styles.termChip,
                calcInputs.term === term.value && styles.termChipActive
              ]}
              onPress={() => setCalcInputs(prev => ({ ...prev, term: term.value }))}
            >
              <Text style={[
                styles.termChipText,
                calcInputs.term === term.value && styles.termChipTextActive
              ]}>
                {term.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button
          title="Calculate"
          onPress={calculateLoan}
          loading={calculating}
          style={styles.calculateButton}
        />

        {calcResults && (
          <View style={styles.calcResults}>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Monthly Payment</Text>
              <Text style={[
                styles.resultValue,
                styles.resultValueLarge,
                !calcResults.affordable && { color: colors.error }
              ]}>
                {formatCurrency(calcResults.monthlyPayment)}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Total Payment</Text>
              <Text style={styles.resultValue}>{formatCurrency(calcResults.totalPayment)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Total Interest</Text>
              <Text style={[styles.resultValue, { color: colors.error }]}>{formatCurrency(calcResults.totalInterest)}</Text>
            </View>
            <View style={[styles.resultRow, styles.resultRowHighlight]}>
              <Text style={styles.resultLabel}>New DTI</Text>
              <Text style={[
                styles.resultValue,
                { color: calcResults.newDTI > 43 ? colors.error : calcResults.newDTI > 36 ? colors.warning : colors.success }
              ]}>
                {calcResults.newDTI.toFixed(1)}%
              </Text>
            </View>
            {!calcResults.affordable && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                  This payment exceeds your available amount. Consider a smaller loan or longer term.
                </Text>
              </View>
            )}
          </View>
        )}
      </Card>

      <Card style={styles.eligibilityCard}>
        <Text style={styles.sectionTitle}>Check Eligibility</Text>

        <Text style={styles.inputLabel}>Loan Purpose</Text>
        <TouchableOpacity
          style={styles.picker}
          onPress={() => setShowPurposePicker(true)}
        >
          {selectedPurpose ? (
            <Text style={styles.pickerText}>{selectedPurpose.label}</Text>
          ) : (
            <Text style={styles.pickerPlaceholder}>Select purpose</Text>
          )}
          <Text style={styles.pickerArrow}>▼</Text>
        </TouchableOpacity>

        <CurrencyInput
          label="Desired Amount"
          value={eligInputs.amount}
          onChangeValue={(v) => setEligInputs(prev => ({ ...prev, amount: v }))}
        />

        <Button
          title="Check Eligibility"
          variant="secondary"
          onPress={checkEligibility}
          loading={checkingElig}
          style={styles.checkButton}
        />

        {eligResults && (
          <View style={styles.eligResults}>
            <View style={[
              styles.eligStatus,
              { backgroundColor: eligResults.eligible ? colors.success + '20' : colors.error + '20' }
            ]}>
              <Text style={styles.eligStatusIcon}>
                {eligResults.eligible ? '✅' : '❌'}
              </Text>
              <Text style={[
                styles.eligStatusText,
                { color: eligResults.eligible ? colors.success : colors.error }
              ]}>
                {eligResults.eligible ? 'Likely Eligible' : 'May Not Qualify'}
              </Text>
            </View>

            <View style={styles.eligDetail}>
              <Text style={styles.eligDetailLabel}>Safe Amount Range</Text>
              <Text style={styles.eligDetailValue}>{eligResults.safeRange}</Text>
            </View>
            <View style={styles.eligDetail}>
              <Text style={styles.eligDetailLabel}>Recommended Term</Text>
              <Text style={styles.eligDetailValue}>{eligResults.recommendedTerm}</Text>
            </View>
            <View style={styles.eligDetail}>
              <Text style={styles.eligDetailLabel}>Estimated Rate Range</Text>
              <Text style={styles.eligDetailValue}>{eligResults.estimatedRateRange}</Text>
            </View>

            {eligResults.warnings.length > 0 && (
              <View style={styles.warningsSection}>
                {eligResults.warnings.map((warning, i) => (
                  <View key={i} style={styles.warningItem}>
                    <Text style={styles.warningIcon}>⚠️</Text>
                    <Text style={styles.warningItemText}>{warning}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </Card>

      <Card style={styles.loanTypesCard}>
        <Text style={styles.sectionTitle}>Loan Types Info</Text>
        
        {LOAN_TYPES_INFO.map((loan, index) => (
          <TouchableOpacity
            key={index}
            style={styles.loanTypeItem}
            onPress={() => setExpandedLoanType(expandedLoanType === index ? null : index)}
          >
            <View style={styles.loanTypeHeader}>
              <Text style={styles.loanTypeIcon}>{loan.icon}</Text>
              <Text style={styles.loanTypeName}>{loan.name}</Text>
              <Text style={styles.loanTypeRates}>{loan.rates}</Text>
              <Text style={styles.expandIcon}>{expandedLoanType === index ? '▲' : '▼'}</Text>
            </View>
            {expandedLoanType === index && (
              <View style={styles.loanTypeDetails}>
                <Text style={styles.loanTypeDetailLabel}>Best For:</Text>
                <Text style={styles.loanTypeDetailText}>{loan.bestFor}</Text>
                <Text style={styles.loanTypeDetailLabel}>Requirements:</Text>
                <Text style={styles.loanTypeDetailText}>{loan.requirements}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </Card>

      {calcResults && (
        <Card style={styles.impactCard}>
          <Text style={styles.sectionTitle}>Impact Analysis</Text>
          
          <View style={styles.impactComparison}>
            <View style={styles.impactColumn}>
              <Text style={styles.impactColumnTitle}>Before</Text>
              <Text style={styles.impactValue}>{formatCurrency(affordability.currentDebtPayments)}</Text>
              <Text style={styles.impactLabel}>Monthly Debt</Text>
              <Text style={[styles.impactDTI, { color: dtiStatus.color }]}>
                {affordability.currentDTI.toFixed(1)}% DTI
              </Text>
            </View>
            <View style={styles.impactArrow}>
              <Text style={styles.impactArrowText}>→</Text>
            </View>
            <View style={styles.impactColumn}>
              <Text style={styles.impactColumnTitle}>After</Text>
              <Text style={styles.impactValue}>
                {formatCurrency(affordability.currentDebtPayments + calcResults.monthlyPayment)}
              </Text>
              <Text style={styles.impactLabel}>Monthly Debt</Text>
              <Text style={[
                styles.impactDTI,
                { color: calcResults.newDTI > 43 ? colors.error : calcResults.newDTI > 36 ? colors.warning : colors.success }
              ]}>
                {calcResults.newDTI.toFixed(1)}% DTI
              </Text>
            </View>
          </View>

          <View style={styles.impactSavings}>
            <Text style={styles.impactSavingsLabel}>Monthly Impact on Savings</Text>
            <Text style={[styles.impactSavingsValue, { color: colors.error }]}>
              -{formatCurrency(calcResults.monthlyPayment)}
            </Text>
          </View>
        </Card>
      )}

      <TouchableOpacity
        style={styles.aiButton}
        onPress={() => navigation.navigate('AIAdvice', { type: 'Loan' })}
      >
        <Text style={styles.aiButtonIcon}>🤖</Text>
        <View style={styles.aiButtonContent}>
          <Text style={styles.aiButtonTitle}>Get AI Loan Guidance</Text>
          <Text style={styles.aiButtonSubtitle}>Personalized recommendations for your situation</Text>
        </View>
        <Text style={styles.aiButtonArrow}>→</Text>
      </TouchableOpacity>

      <Modal
        visible={showPurposePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPurposePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Loan Purpose</Text>
              <TouchableOpacity onPress={() => setShowPurposePicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={LOAN_PURPOSES}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.purposeItem,
                    eligInputs.purpose === item.value && styles.purposeItemActive
                  ]}
                  onPress={() => {
                    setEligInputs(prev => ({ ...prev, purpose: item.value }));
                    setShowPurposePicker(false);
                  }}
                >
                  <Text style={styles.purposeLabel}>{item.label}</Text>
                  {eligInputs.purpose === item.value && (
                    <Text style={styles.purposeCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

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
  applyLoanBanner: {
    backgroundColor: '#FF6B35',
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    overflow: 'hidden'
  },
  applyLoanContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg
  },
  applyLoanIcon: {
    fontSize: 32,
    marginRight: theme.spacing.md
  },
  applyLoanText: {
    flex: 1
  },
  applyLoanTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: '#FFFFFF',
    marginBottom: 2
  },
  applyLoanSubtitle: {
    fontSize: theme.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.9)'
  },
  applyLoanArrow: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold'
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.md
  },
  affordabilityCard: {
    marginBottom: theme.spacing.md
  },
  affordabilityRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md
  },
  affordabilityItem: {
    flex: 1,
    alignItems: 'center'
  },
  affordabilityLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  affordabilityValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary,
    marginTop: 4
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    marginTop: 4
  },
  statusBadgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.medium
  },
  availableSection: {
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: colors.success + '10',
    borderRadius: theme.borderRadius.md
  },
  availableLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  availableValue: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    marginTop: 4
  },
  availableNote: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 4
  },
  calculatorCard: {
    marginBottom: theme.spacing.md
  },
  rateInput: {
    marginBottom: theme.spacing.md
  },
  inputLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: 6
  },
  termOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md
  },
  termChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  termChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary
  },
  termChipText: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  termChipTextActive: {
    color: colors.textWhite,
    fontWeight: theme.fontWeight.semibold
  },
  calculateButton: {
    marginTop: theme.spacing.sm
  },
  calcResults: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm
  },
  resultRowHighlight: {
    backgroundColor: colors.primary + '10',
    marginHorizontal: -theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.sm,
    marginTop: theme.spacing.xs
  },
  resultLabel: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary
  },
  resultValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  resultValueLarge: {
    fontSize: theme.fontSize.xl,
    color: colors.primary
  },
  warningBox: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: colors.error + '10',
    borderRadius: theme.borderRadius.md
  },
  warningText: {
    fontSize: theme.fontSize.sm,
    color: colors.error
  },
  eligibilityCard: {
    marginBottom: theme.spacing.md
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    backgroundColor: colors.surface
  },
  pickerText: {
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  pickerPlaceholder: {
    fontSize: theme.fontSize.md,
    color: colors.textLight
  },
  pickerArrow: {
    fontSize: 12,
    color: colors.textSecondary
  },
  checkButton: {
    marginTop: theme.spacing.sm
  },
  eligResults: {
    marginTop: theme.spacing.md
  },
  eligStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md
  },
  eligStatusIcon: {
    fontSize: 24,
    marginRight: theme.spacing.sm
  },
  eligStatusText: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold
  },
  eligDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  eligDetailLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  eligDetailValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  warningsSection: {
    marginTop: theme.spacing.md
  },
  warningItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.xs
  },
  warningIcon: {
    marginRight: theme.spacing.sm
  },
  warningItemText: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: colors.warning
  },
  loanTypesCard: {
    marginBottom: theme.spacing.md
  },
  loanTypeItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    paddingVertical: theme.spacing.sm
  },
  loanTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  loanTypeIcon: {
    fontSize: 20,
    marginRight: theme.spacing.sm
  },
  loanTypeName: {
    flex: 1,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  loanTypeRates: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginRight: theme.spacing.sm
  },
  expandIcon: {
    fontSize: 10,
    color: colors.textSecondary
  },
  loanTypeDetails: {
    marginTop: theme.spacing.sm,
    paddingLeft: 32,
    paddingTop: theme.spacing.sm
  },
  loanTypeDetailLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textSecondary,
    marginTop: theme.spacing.xs
  },
  loanTypeDetailText: {
    fontSize: theme.fontSize.sm,
    color: colors.textPrimary
  },
  impactCard: {
    marginBottom: theme.spacing.md
  },
  impactComparison: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  impactColumn: {
    flex: 1,
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: colors.background,
    borderRadius: theme.borderRadius.md
  },
  impactColumnTitle: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textSecondary,
    marginBottom: theme.spacing.xs
  },
  impactValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary
  },
  impactLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  impactDTI: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    marginTop: 4
  },
  impactArrow: {
    paddingHorizontal: theme.spacing.sm
  },
  impactArrowText: {
    fontSize: theme.fontSize.xl,
    color: colors.textSecondary
  },
  impactSavings: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider
  },
  impactSavingsLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  impactSavingsValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    maxHeight: '50%'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  modalTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  modalClose: {
    fontSize: 20,
    color: colors.textSecondary,
    padding: 4
  },
  purposeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  purposeItemActive: {
    backgroundColor: colors.primary + '10'
  },
  purposeLabel: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  purposeCheck: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold'
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
