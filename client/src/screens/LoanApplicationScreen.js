import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, FlatList, Switch, KeyboardAvoidingView, Platform, Image } from 'react-native';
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
            <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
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
          <View style={styles.successIconContainer}>
            <Text style={styles.successIcon}>✓</Text>
          </View>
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
          <View style={styles.headerIconContainer}>
            <Text style={styles.headerIcon}>💰</Text>
          </View>
          <Text style={styles.headerTitle}>Apply for a Loan</Text>
          <Text style={styles.headerSubtitle}>
            AI bot instantly matches you with the best loan offers tailored to your profile
          </Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>1</Text>
            </View>
            <Text style={styles.sectionTitle}>Personal Information</Text>
          </View>

          <View style={styles.formField}>
            <Input
              label="Full Name *"
              value={formData.name}
              onChangeText={(text) => updateField('name', text)}
              placeholder="Enter your full name"
              error={errors.name}
            />
          </View>

          <View style={styles.formField}>
            <Input
              label="Email Address *"
              value={formData.email}
              onChangeText={(text) => updateField('email', text)}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />
          </View>

          <View style={styles.formField}>
            <Input
              label="Phone Number (Optional)"
              value={formData.phone}
              onChangeText={(text) => updateField('phone', text)}
              placeholder="+1 (555) 123-4567"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>2</Text>
            </View>
            <Text style={styles.sectionTitle}>Loan Details</Text>
          </View>

          <View style={styles.formField}>
            <Text style={styles.inputLabel}>Loan Type *</Text>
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
              <View style={styles.pickerArrowContainer}>
                <Text style={styles.pickerArrow}>▼</Text>
              </View>
            </TouchableOpacity>
            {errors.loanType && <Text style={styles.errorText}>{errors.loanType}</Text>}
          </View>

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
              label="Loan Purpose (Optional)"
              value={formData.loanPurpose}
              onChangeText={(text) => updateField('loanPurpose', text)}
              placeholder="e.g., Debt consolidation, home improvement..."
              multiline
              numberOfLines={3}
              style={styles.textArea}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>3</Text>
            </View>
            <Text style={styles.sectionTitle}>Financial Profile</Text>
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
              <View style={styles.pickerArrowContainer}>
                <Text style={styles.pickerArrow}>▼</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.formField}>
            <Text style={styles.inputLabel}>Employment Status</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowEmploymentPicker(true)}
            >
              <Text style={styles.pickerButtonText}>
                {getEmploymentLabel()}
              </Text>
              <View style={styles.pickerArrowContainer}>
                <Text style={styles.pickerArrow}>▼</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.formField}>
            <CurrencyInput
              label="Monthly Income (Optional)"
              value={formData.monthlyIncome}
              onChangeValue={(value) => updateField('monthlyIncome', value)}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.consentSection}>
            <TouchableOpacity 
              style={styles.consentRow}
              onPress={() => updateField('tcpaConsent', !formData.tcpaConsent)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.checkbox,
                formData.tcpaConsent && styles.checkboxChecked,
                errors.tcpaConsent && styles.checkboxError
              ]}>
                {formData.tcpaConsent && <Text style={styles.checkboxMark}>✓</Text>}
              </View>
              <Text style={styles.consentText}>
                I agree to receive communication with updates and offers to my email address. TCPA Consent *
              </Text>
            </TouchableOpacity>
            {errors.tcpaConsent && <Text style={styles.errorText}>{errors.tcpaConsent}</Text>}
          </View>

          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>
              {submitting ? 'Submitting...' : 'I Want Funds'}
            </Text>
            {!submitting && <Text style={styles.submitButtonIcon}>→</Text>}
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            By submitting this application, you authorize us to share your information with our lending partners to find you the best loan offers. Your credit score will not be affected by this inquiry.
          </Text>
        </View>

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
    backgroundColor: '#F8FAFC'
  },
  content: {
    paddingBottom: 40
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: '#1E3A5F',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32
  },
  headerIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  headerIcon: {
    fontSize: 36
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8
  },
  headerSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 22
  },
  formContainer: {
    marginTop: -20,
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF6B35',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  sectionIconText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A5F'
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 24
  },
  formField: {
    marginBottom: 20
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 52
  },
  pickerButtonError: {
    borderColor: '#EF4444'
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#1E3A5F',
    flex: 1
  },
  pickerPlaceholder: {
    color: '#9CA3AF'
  },
  pickerArrowContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center'
  },
  pickerArrow: {
    fontSize: 10,
    color: '#6B7280'
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top'
  },
  consentSection: {
    marginBottom: 24
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginRight: 12,
    marginTop: 2
  },
  checkboxChecked: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35'
  },
  checkboxError: {
    borderColor: '#EF4444'
  },
  checkboxMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold'
  },
  consentText: {
    flex: 1,
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    paddingVertical: 18,
    marginBottom: 16,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  submitButtonDisabled: {
    opacity: 0.7
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold'
  },
  submitButtonIcon: {
    color: '#FFFFFF',
    fontSize: 20,
    marginLeft: 8
  },
  disclaimer: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 6
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '70%',
    overflow: 'hidden'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#F8FAFC'
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A5F'
  },
  modalCloseBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 8
  },
  modalClose: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500'
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  pickerItemSelected: {
    backgroundColor: '#FFF5F2'
  },
  pickerItemText: {
    fontSize: 16,
    color: '#374151'
  },
  pickerItemTextSelected: {
    color: '#FF6B35',
    fontWeight: '600'
  },
  checkmark: {
    fontSize: 18,
    color: '#FF6B35',
    fontWeight: 'bold'
  },
  successContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20
  },
  successCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24
  },
  successIcon: {
    fontSize: 40,
    color: '#FFFFFF'
  },
  successTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 12
  },
  successMessage: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 24
  },
  applicationDetails: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280'
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E3A5F'
  },
  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D97706'
  },
  nextSteps: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 20
  },
  successButton: {
    width: '100%',
    marginBottom: 16
  },
  applyAgainLink: {
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: '600'
  },
  bottomPadding: {
    height: 40
  }
});

export default LoanApplicationScreen;
