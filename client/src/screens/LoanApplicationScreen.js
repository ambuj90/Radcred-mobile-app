import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, FlatList, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { CurrencyInput } from '../components/CurrencyInput';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';
import { loanApi } from '../api/loanApi';

const LOAN_TYPES = [
  { value: 'PAYDAY_LOAN', label: 'Payday Loan' },
  { value: 'INSTALLMENT_LOANS', label: 'Installment Loans' },
  { value: 'NO_CREDIT_CHECK_LOANS', label: 'No Credit Check Loans' },
  { value: 'BAD_CREDIT_LOANS', label: 'Bad Credit Loans' },
  { value: 'PERSONAL_LOAN', label: 'Personal Loan' },
  { value: 'DEBT_CONSOLIDATION_LOAN', label: 'Debt Consolidation Loan' },
  { value: 'EMERGENCY_LOAN', label: 'Emergency Loan' },
  { value: 'AUTO_LOAN', label: 'Auto Loan' },
  { value: 'HOME_LOAN', label: 'Home Loan' },
  { value: 'STUDENT_LOAN', label: 'Student Loan' },
  { value: 'BUSINESS_LOAN', label: 'Business Loan' }
];

const CREDIT_SCORE_RANGES = [
  { value: 'UNKNOWN', label: 'Select Credit Score (Optional)' },
  { value: 'EXCELLENT_750_PLUS', label: 'Excellent (750+)' },
  { value: 'GOOD_700_749', label: 'Good (700-749)' },
  { value: 'FAIR_650_699', label: 'Fair (650-699)' },
  { value: 'POOR_600_649', label: 'Poor (600-649)' },
  { value: 'BAD_BELOW_600', label: 'Bad (Below 600)' }
];

const EMPLOYMENT_STATUS = [
  { value: 'EMPLOYED', label: 'Employed' },
  { value: 'SELF_EMPLOYED', label: 'Self-Employed' },
  { value: 'UNEMPLOYED', label: 'Unemployed' },
  { value: 'RETIRED', label: 'Retired' },
  { value: 'STUDENT', label: 'Student' },
  { value: 'OTHER', label: 'Other' }
];

export const LoanApplicationScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [applicationResult, setApplicationResult] = useState(null);

  const [showLoanTypePicker, setShowLoanTypePicker] = useState(false);
  const [showCreditPicker, setShowCreditPicker] = useState(false);
  const [showEmploymentPicker, setShowEmploymentPicker] = useState(false);

  const [formData, setFormData] = useState({
    name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '',
    email: user?.email || '',
    phone: user?.phone || '',
    loanType: '',
    loanAmount: 0,
    creditScoreRange: 'UNKNOWN',
    employmentStatus: 'EMPLOYED',
    monthlyIncome: 0,
    loanPurpose: '',
    tcpaConsent: false
  });

  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.loanType) {
      newErrors.loanType = 'Please select a loan type';
    }
    if (!formData.loanAmount || formData.loanAmount < 100) {
      newErrors.loanAmount = 'Loan amount must be at least $100';
    }
    if (!formData.tcpaConsent) {
      newErrors.tcpaConsent = 'You must agree to the terms to proceed';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await loanApi.submitApplication(formData);
      setApplicationResult(result.application);
      setShowSuccess(true);
    } catch (error) {
      Alert.alert(
        'Submission Failed',
        error.response?.data?.message || 'Failed to submit loan application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getLoanTypeLabel = () => {
    const type = LOAN_TYPES.find(t => t.value === formData.loanType);
    return type ? type.label : 'Select Loan Type';
  };

  const getCreditLabel = () => {
    const range = CREDIT_SCORE_RANGES.find(r => r.value === formData.creditScoreRange);
    return range ? range.label : 'Select Credit Score (Optional)';
  };

  const getEmploymentLabel = () => {
    const status = EMPLOYMENT_STATUS.find(s => s.value === formData.employmentStatus);
    return status ? status.label : 'Select Employment Status';
  };

  const renderPickerModal = (visible, onClose, title, data, selectedValue, onSelect) => (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.modalClose}>Close</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={data}
            keyExtractor={item => item.value}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.pickerItem,
                  selectedValue === item.value && styles.pickerItemSelected
                ]}
                onPress={() => {
                  onSelect(item.value);
                  onClose();
                }}
              >
                <Text style={[
                  styles.pickerItemText,
                  selectedValue === item.value && styles.pickerItemTextSelected
                ]}>
                  {item.label}
                </Text>
                {selectedValue === item.value && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );

  if (showSuccess && applicationResult) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.successContainer}>
        <View style={styles.successCard}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successTitle}>Application Submitted!</Text>
          <Text style={styles.successMessage}>
            Your loan application has been successfully submitted. Our AI bot will instantly match you with the best loan offers tailored to your profile.
          </Text>
          
          <View style={styles.applicationDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Application Number</Text>
              <Text style={styles.detailValue}>{applicationResult.applicationNumber}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Loan Type</Text>
              <Text style={styles.detailValue}>
                {LOAN_TYPES.find(t => t.value === applicationResult.loanType)?.label}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Amount Requested</Text>
              <Text style={styles.detailValue}>{formatCurrency(applicationResult.loanAmount)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>PENDING REVIEW</Text>
              </View>
            </View>
          </View>

          <Text style={styles.nextSteps}>
            We will review your application and contact you within 24-48 hours with available loan offers.
          </Text>

          <Button
            title="Back to Dashboard"
            onPress={() => navigation.navigate('Dashboard')}
            style={styles.successButton}
          />
          <TouchableOpacity onPress={() => {
            setShowSuccess(false);
            setFormData({
              name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '',
              email: user?.email || '',
              phone: user?.phone || '',
              loanType: '',
              loanAmount: 0,
              creditScoreRange: 'UNKNOWN',
              employmentStatus: 'EMPLOYED',
              monthlyIncome: 0,
              loanPurpose: '',
              tcpaConsent: false
            });
          }}>
            <Text style={styles.applyAgainLink}>Apply for Another Loan</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🏦</Text>
          <Text style={styles.headerTitle}>Apply for a Loan</Text>
          <Text style={styles.headerSubtitle}>
            AI bot instantly matches you with the best loan offers tailored to your profile.
          </Text>
        </View>

        <Card style={styles.formCard}>
          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Input
                label="Name *"
                value={formData.name}
                onChangeText={(text) => updateField('name', text)}
                placeholder="Your full name"
                error={errors.name}
              />
            </View>
            <View style={styles.formField}>
              <Input
                label="Your Email *"
                value={formData.email}
                onChangeText={(text) => updateField('email', text)}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
              />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.inputLabel}>Select Loan Type *</Text>
              <TouchableOpacity
                style={[styles.pickerButton, errors.loanType && styles.pickerButtonError]}
                onPress={() => setShowLoanTypePicker(true)}
              >
                <Text style={[
                  styles.pickerButtonText,
                  !formData.loanType && styles.pickerPlaceholder
                ]}>
                  {getLoanTypeLabel()}
                </Text>
                <Text style={styles.pickerArrow}>▼</Text>
              </TouchableOpacity>
              {errors.loanType && <Text style={styles.errorText}>{errors.loanType}</Text>}
            </View>
            <View style={styles.formField}>
              <Text style={styles.inputLabel}>Credit Score (Optional)</Text>
              <TouchableOpacity
                style={styles.pickerButton}
                onPress={() => setShowCreditPicker(true)}
              >
                <Text style={[
                  styles.pickerButtonText,
                  formData.creditScoreRange === 'UNKNOWN' && styles.pickerPlaceholder
                ]}>
                  {getCreditLabel()}
                </Text>
                <Text style={styles.pickerArrow}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <CurrencyInput
                label="Loan Amount *"
                value={formData.loanAmount}
                onChangeValue={(value) => updateField('loanAmount', value)}
                error={errors.loanAmount}
              />
            </View>
            <View style={styles.formField}>
              <Input
                label="Phone (Optional)"
                value={formData.phone}
                onChangeText={(text) => updateField('phone', text)}
                placeholder="+1 (555) 123-4567"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.inputLabel}>Employment Status</Text>
              <TouchableOpacity
                style={styles.pickerButton}
                onPress={() => setShowEmploymentPicker(true)}
              >
                <Text style={styles.pickerButtonText}>
                  {getEmploymentLabel()}
                </Text>
                <Text style={styles.pickerArrow}>▼</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.formField}>
              <CurrencyInput
                label="Monthly Income (Optional)"
                value={formData.monthlyIncome}
                onChangeValue={(value) => updateField('monthlyIncome', value)}
              />
            </View>
          </View>

          <Input
            label="Loan Purpose (Optional)"
            value={formData.loanPurpose}
            onChangeText={(text) => updateField('loanPurpose', text)}
            placeholder="e.g., Debt consolidation, home improvement, medical expenses"
            multiline
            numberOfLines={2}
          />

          <View style={styles.consentSection}>
            <TouchableOpacity 
              style={styles.consentRow}
              onPress={() => updateField('tcpaConsent', !formData.tcpaConsent)}
            >
              <View style={[
                styles.checkbox,
                formData.tcpaConsent && styles.checkboxChecked,
                errors.tcpaConsent && styles.checkboxError
              ]}>
                {formData.tcpaConsent && <Text style={styles.checkboxMark}>✓</Text>}
              </View>
              <Text style={styles.consentText}>
                I agree to receive communication with updates and offers to my email address. TCPA Consent
              </Text>
            </TouchableOpacity>
            {errors.tcpaConsent && <Text style={styles.errorText}>{errors.tcpaConsent}</Text>}
          </View>

          <Button
            title={submitting ? 'Submitting...' : 'I Want Funds'}
            onPress={handleSubmit}
            disabled={submitting}
            style={styles.submitButton}
          />

          <Text style={styles.disclaimer}>
            By submitting this application, you authorize us to share your information with our lending partners to find you the best loan offers. Your credit score will not be affected by this inquiry.
          </Text>
        </Card>

        <View style={styles.bottomPadding} />

        {renderPickerModal(
          showLoanTypePicker,
          () => setShowLoanTypePicker(false),
          'Select Loan Type',
          LOAN_TYPES,
          formData.loanType,
          (value) => updateField('loanType', value)
        )}

        {renderPickerModal(
          showCreditPicker,
          () => setShowCreditPicker(false),
          'Select Credit Score',
          CREDIT_SCORE_RANGES,
          formData.creditScoreRange,
          (value) => updateField('creditScoreRange', value)
        )}

        {renderPickerModal(
          showEmploymentPicker,
          () => setShowEmploymentPicker(false),
          'Employment Status',
          EMPLOYMENT_STATUS,
          formData.employmentStatus,
          (value) => updateField('employmentStatus', value)
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    padding: theme.spacing.lg
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.md
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: theme.spacing.sm
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.xl
  },
  formCard: {
    padding: theme.spacing.xl
  },
  formRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md
  },
  formField: {
    flex: 1
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: theme.spacing.xs
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    minHeight: 48
  },
  pickerButtonError: {
    borderColor: colors.error
  },
  pickerButtonText: {
    fontSize: 16,
    color: colors.text,
    flex: 1
  },
  pickerPlaceholder: {
    color: colors.textSecondary
  },
  pickerArrow: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: theme.spacing.sm
  },
  consentSection: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  checkboxError: {
    borderColor: colors.error
  },
  checkboxMark: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold'
  },
  consentText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20
  },
  submitButton: {
    backgroundColor: '#FF6B35',
    marginBottom: theme.spacing.md
  },
  disclaimer: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18
  },
  errorText: {
    fontSize: 12,
    color: colors.error,
    marginTop: theme.spacing.xs
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: theme.borderRadius.lg,
    width: '100%',
    maxWidth: 400,
    maxHeight: '70%',
    overflow: 'hidden'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text
  },
  modalClose: {
    fontSize: 16,
    color: colors.primary
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  pickerItemSelected: {
    backgroundColor: colors.primary + '10'
  },
  pickerItemText: {
    fontSize: 16,
    color: colors.text
  },
  pickerItemTextSelected: {
    color: colors.primary,
    fontWeight: '600'
  },
  checkmark: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold'
  },
  successContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: theme.spacing.lg
  },
  successCard: {
    backgroundColor: colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadow.md
  },
  successIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.lg
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: theme.spacing.md
  },
  successMessage: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 24
  },
  applicationDetails: {
    width: '100%',
    backgroundColor: colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm
  },
  detailLabel: {
    fontSize: 14,
    color: colors.textSecondary
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text
  },
  statusBadge: {
    backgroundColor: colors.warning + '20',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.warning
  },
  nextSteps: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 20
  },
  successButton: {
    width: '100%',
    marginBottom: theme.spacing.md
  },
  applyAgainLink: {
    fontSize: 16,
    color: colors.primary,
    textDecorationLine: 'underline'
  },
  bottomPadding: {
    height: 40
  }
});

export default LoanApplicationScreen;
