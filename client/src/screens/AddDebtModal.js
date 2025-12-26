import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, FlatList } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Input } from '../components/Input';
import { CurrencyInput } from '../components/CurrencyInput';
import { Button } from '../components/Button';
import { creditApi } from '../api/creditApi';

const DEBT_TYPES = [
  { value: 'CREDIT_CARD', label: 'Credit Card', icon: '💳', hasLimit: true },
  { value: 'MORTGAGE', label: 'Mortgage', icon: '🏠', hasLimit: false },
  { value: 'AUTO_LOAN', label: 'Auto Loan', icon: '🚗', hasLimit: false },
  { value: 'STUDENT_LOAN', label: 'Student Loan', icon: '🎓', hasLimit: false },
  { value: 'PERSONAL_LOAN', label: 'Personal Loan', icon: '💵', hasLimit: false },
  { value: 'MEDICAL_DEBT', label: 'Medical Debt', icon: '🏥', hasLimit: false },
  { value: 'HOME_EQUITY', label: 'Home Equity Loan/HELOC', icon: '🏘️', hasLimit: true },
  { value: 'OTHER', label: 'Other Debt', icon: '📋', hasLimit: false }
];

const DUE_DAYS = Array.from({ length: 31 }, (_, i) => ({ value: i + 1, label: `${i + 1}` }));

export const AddDebtScreen = ({ navigation, route }) => {
  const editItem = route?.params?.debt;
  const isEditing = !!editItem;

  const [formData, setFormData] = useState({
    debtType: editItem?.debtType || '',
    lenderName: editItem?.lenderName || '',
    currentBalance: editItem?.currentBalance || 0,
    creditLimit: editItem?.creditLimit || 0,
    interestRate: editItem?.interestRate?.toString() || '',
    minimumPayment: editItem?.minimumPayment || 0,
    dueDay: editItem?.dueDay || null
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showDueDayPicker, setShowDueDayPicker] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const selectedType = DEBT_TYPES.find(t => t.value === formData.debtType);
  const showCreditLimit = selectedType?.hasLimit;

  const validate = () => {
    const newErrors = {};
    
    if (!formData.debtType) {
      newErrors.debtType = 'Please select a debt type';
    }
    
    if (!formData.lenderName.trim()) {
      newErrors.lenderName = 'Please enter lender name';
    }
    
    if (!formData.currentBalance || formData.currentBalance <= 0) {
      newErrors.currentBalance = 'Please enter current balance';
    }

    if (showCreditLimit && (!formData.creditLimit || formData.creditLimit <= 0)) {
      newErrors.creditLimit = 'Please enter credit limit';
    }
    
    const apr = parseFloat(formData.interestRate);
    if (isNaN(apr) || apr < 0 || apr > 100) {
      newErrors.interestRate = 'Please enter a valid interest rate (0-100%)';
    }

    if (!formData.minimumPayment || formData.minimumPayment <= 0) {
      newErrors.minimumPayment = 'Please enter minimum payment';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const data = {
        debtType: formData.debtType,
        lenderName: formData.lenderName.trim(),
        currentBalance: formData.currentBalance,
        interestRate: parseFloat(formData.interestRate),
        minimumPayment: formData.minimumPayment,
        ...(showCreditLimit && { creditLimit: formData.creditLimit }),
        ...(formData.dueDay && { dueDay: formData.dueDay })
      };

      if (isEditing) {
        await creditApi.updateDebt(editItem._id, data);
        Alert.alert('Success', 'Debt updated successfully');
      } else {
        await creditApi.addDebt(data);
        Alert.alert('Success', 'Debt added successfully');
      }
      
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to save debt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{isEditing ? 'Edit Debt' : 'Add Debt'}</Text>
      <Text style={styles.subtitle}>Track your debts for accurate credit analysis</Text>

      <View style={styles.form}>
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Debt Type</Text>
          <TouchableOpacity
            style={[styles.picker, errors.debtType && styles.pickerError]}
            onPress={() => setShowTypePicker(true)}
          >
            {selectedType ? (
              <View style={styles.pickerValue}>
                <Text style={styles.pickerIcon}>{selectedType.icon}</Text>
                <Text style={styles.pickerText}>{selectedType.label}</Text>
              </View>
            ) : (
              <Text style={styles.pickerPlaceholder}>Select debt type</Text>
            )}
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>
          {errors.debtType && <Text style={styles.errorText}>{errors.debtType}</Text>}
        </View>

        <Input
          label="Lender Name"
          value={formData.lenderName}
          onChangeText={(v) => updateField('lenderName', v)}
          placeholder="e.g., Chase, Bank of America"
          error={errors.lenderName}
        />

        <CurrencyInput
          label="Current Balance"
          value={formData.currentBalance}
          onChangeValue={(v) => updateField('currentBalance', v)}
          error={errors.currentBalance}
        />

        {showCreditLimit && (
          <CurrencyInput
            label="Credit Limit"
            value={formData.creditLimit}
            onChangeValue={(v) => updateField('creditLimit', v)}
            error={errors.creditLimit}
          />
        )}

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Interest Rate (APR %)</Text>
          <Input
            value={formData.interestRate}
            onChangeText={(v) => updateField('interestRate', v.replace(/[^0-9.]/g, ''))}
            placeholder="e.g., 19.99"
            keyboardType="decimal-pad"
            error={errors.interestRate}
            rightIcon={<Text style={styles.percentSymbol}>%</Text>}
          />
        </View>

        <CurrencyInput
          label="Minimum Payment"
          value={formData.minimumPayment}
          onChangeValue={(v) => updateField('minimumPayment', v)}
          error={errors.minimumPayment}
        />

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Payment Due Day (Optional)</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowDueDayPicker(true)}
          >
            {formData.dueDay ? (
              <Text style={styles.pickerText}>Day {formData.dueDay} of each month</Text>
            ) : (
              <Text style={styles.pickerPlaceholder}>Select due day</Text>
            )}
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>
        </View>

        <Button
          title={isEditing ? 'Update Debt' : 'Add Debt'}
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
        />

        <Button
          title="Cancel"
          variant="outline"
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        />
      </View>

      <Modal
        visible={showTypePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTypePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Debt Type</Text>
              <TouchableOpacity onPress={() => setShowTypePicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={DEBT_TYPES}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.typeItem,
                    formData.debtType === item.value && styles.typeItemActive
                  ]}
                  onPress={() => {
                    updateField('debtType', item.value);
                    setShowTypePicker(false);
                  }}
                >
                  <Text style={styles.typeIcon}>{item.icon}</Text>
                  <Text style={styles.typeLabel}>{item.label}</Text>
                  {formData.debtType === item.value && (
                    <Text style={styles.typeCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDueDayPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDueDayPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentSmall}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Due Day</Text>
              <TouchableOpacity onPress={() => setShowDueDayPicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.daysGrid}>
              {DUE_DAYS.map((day) => (
                <TouchableOpacity
                  key={day.value}
                  style={[
                    styles.dayItem,
                    formData.dueDay === day.value && styles.dayItemActive
                  ]}
                  onPress={() => {
                    updateField('dueDay', day.value);
                    setShowDueDayPicker(false);
                  }}
                >
                  <Text style={[
                    styles.dayText,
                    formData.dueDay === day.value && styles.dayTextActive
                  ]}>
                    {day.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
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
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.xs
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginBottom: theme.spacing.lg
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadow.sm
  },
  fieldContainer: {
    marginBottom: theme.spacing.md
  },
  fieldLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: 6
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    height: 48
  },
  pickerError: {
    borderColor: colors.error
  },
  pickerValue: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  pickerIcon: {
    fontSize: 20,
    marginRight: theme.spacing.sm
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
  errorText: {
    fontSize: theme.fontSize.sm,
    color: colors.error,
    marginTop: 4
  },
  percentSymbol: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary
  },
  submitButton: {
    marginTop: theme.spacing.lg
  },
  cancelButton: {
    marginTop: theme.spacing.sm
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
    maxHeight: '60%'
  },
  modalContentSmall: {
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
  typeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  typeItemActive: {
    backgroundColor: colors.primary + '10'
  },
  typeIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md
  },
  typeLabel: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  typeCheck: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold'
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: theme.spacing.md
  },
  dayItem: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.md
  },
  dayItemActive: {
    backgroundColor: colors.primary
  },
  dayText: {
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  dayTextActive: {
    color: colors.textWhite,
    fontWeight: theme.fontWeight.bold
  }
});
