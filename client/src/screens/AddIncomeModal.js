import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, Modal, FlatList } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Input } from '../components/Input';
import { CurrencyInput } from '../components/CurrencyInput';
import { DatePicker } from '../components/DatePicker';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { incomeApi } from '../api/incomeApi';
import api from '../api/api';

const INCOME_SOURCES = [
  { value: 'SALARY', label: 'Salary', icon: '💼' },
  { value: 'WAGES', label: 'Hourly Wages', icon: '💵' },
  { value: 'BONUS', label: 'Bonus', icon: '🎁' },
  { value: 'COMMISSION', label: 'Commission', icon: '📈' },
  { value: 'FREELANCE', label: 'Freelance', icon: '💻' },
  { value: 'BUSINESS', label: 'Business Income', icon: '🏢' },
  { value: 'RENTAL', label: 'Rental Income', icon: '🏠' },
  { value: 'DIVIDENDS', label: 'Dividends', icon: '📊' },
  { value: 'INTEREST', label: 'Interest', icon: '🏦' },
  { value: 'CAPITAL_GAINS', label: 'Capital Gains', icon: '📈' },
  { value: 'PENSION', label: 'Pension', icon: '👴' },
  { value: 'SOCIAL_SECURITY', label: 'Social Security', icon: '🏛️' },
  { value: 'UNEMPLOYMENT', label: 'Unemployment', icon: '📋' },
  { value: 'DISABILITY', label: 'Disability', icon: '♿' },
  { value: 'CHILD_SUPPORT', label: 'Child Support', icon: '👶' },
  { value: 'ALIMONY', label: 'Alimony', icon: '💍' },
  { value: 'GIFTS', label: 'Gifts', icon: '🎀' },
  { value: 'INHERITANCE', label: 'Inheritance', icon: '📜' },
  { value: 'TAX_REFUND', label: 'Tax Refund', icon: '💰' },
  { value: 'CASHBACK', label: 'Cashback/Rewards', icon: '💳' },
  { value: 'SIDE_HUSTLE', label: 'Side Hustle', icon: '🔧' },
  { value: 'ROYALTIES', label: 'Royalties', icon: '👑' },
  { value: 'OTHER', label: 'Other Income', icon: '💵' }
];

export const AddIncomeScreen = ({ navigation, route }) => {
  const editItem = route?.params?.item;
  const isEditing = !!editItem;

  const [formData, setFormData] = useState({
    amount: editItem?.amount || 0,
    source: editItem?.source || '',
    description: editItem?.description || '',
    date: editItem?.date ? new Date(editItem.date) : new Date(),
    isRecurring: editItem?.isRecurring || false,
    recurringFrequency: editItem?.recurringFrequency || 'monthly'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showSourcePicker, setShowSourcePicker] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }
    
    if (!formData.source) {
      newErrors.source = 'Please select an income source';
    }
    
    if (!formData.date) {
      newErrors.date = 'Please select a date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const data = {
        amount: formData.amount,
        source: formData.source,
        description: formData.description.trim() || undefined,
        date: formData.date.toISOString(),
        isRecurring: formData.isRecurring,
        ...(formData.isRecurring && { recurringFrequency: formData.recurringFrequency })
      };

      if (isEditing) {
        await incomeApi.updateIncome(editItem._id, data);
        Alert.alert('Success', 'Income updated successfully');
      } else {
        await incomeApi.addIncome(data);
        Alert.alert('Success', 'Income added successfully');
      }
      
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to save income');
    } finally {
      setLoading(false);
    }
  };

  const selectedSource = INCOME_SOURCES.find(s => s.value === formData.source);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{isEditing ? 'Edit Income' : 'Add Income'}</Text>
      <Text style={styles.subtitle}>Record your income entry</Text>

      <View style={styles.form}>
        <CurrencyInput
          label="Amount"
          value={formData.amount}
          onChangeValue={(v) => updateField('amount', v)}
          error={errors.amount}
        />

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Income Source</Text>
          <TouchableOpacity
            style={[styles.picker, errors.source && styles.pickerError]}
            onPress={() => setShowSourcePicker(true)}
          >
            {selectedSource ? (
              <View style={styles.pickerValue}>
                <Text style={styles.pickerIcon}>{selectedSource.icon}</Text>
                <Text style={styles.pickerText}>{selectedSource.label}</Text>
              </View>
            ) : (
              <Text style={styles.pickerPlaceholder}>Select income source</Text>
            )}
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>
          {errors.source && <Text style={styles.errorText}>{errors.source}</Text>}
        </View>

        <Input
          label="Description (Optional)"
          value={formData.description}
          onChangeText={(v) => updateField('description', v)}
          placeholder="e.g., December salary"
          multiline
        />

        <DatePicker
          label="Date"
          value={formData.date}
          onChangeDate={(v) => updateField('date', v)}
          error={errors.date}
          maxDate={new Date()}
        />

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchLabel}>Recurring Income</Text>
            <Text style={styles.switchDescription}>This income repeats regularly</Text>
          </View>
          <Switch
            value={formData.isRecurring}
            onValueChange={(v) => updateField('isRecurring', v)}
            trackColor={{ false: colors.border, true: colors.income }}
            thumbColor={colors.surface}
          />
        </View>

        {formData.isRecurring && (
          <View style={styles.frequencyContainer}>
            <Text style={styles.fieldLabel}>Frequency</Text>
            <View style={styles.frequencyOptions}>
              {['weekly', 'biweekly', 'monthly', 'quarterly', 'annually'].map(freq => (
                <TouchableOpacity
                  key={freq}
                  style={[
                    styles.frequencyChip,
                    formData.recurringFrequency === freq && styles.frequencyChipActive
                  ]}
                  onPress={() => updateField('recurringFrequency', freq)}
                >
                  <Text style={[
                    styles.frequencyText,
                    formData.recurringFrequency === freq && styles.frequencyTextActive
                  ]}>
                    {freq.charAt(0).toUpperCase() + freq.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <Button
          title={isEditing ? 'Update Income' : 'Add Income'}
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
        visible={showSourcePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSourcePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Income Source</Text>
              <TouchableOpacity onPress={() => setShowSourcePicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={INCOME_SOURCES}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.sourceItem,
                    formData.source === item.value && styles.sourceItemActive
                  ]}
                  onPress={() => {
                    updateField('source', item.value);
                    setShowSourcePicker(false);
                  }}
                >
                  <Text style={styles.sourceIcon}>{item.icon}</Text>
                  <Text style={styles.sourceLabel}>{item.label}</Text>
                  {formData.source === item.value && (
                    <Text style={styles.sourceCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    marginTop: theme.spacing.sm
  },
  switchLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  switchDescription: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2
  },
  frequencyContainer: {
    marginBottom: theme.spacing.md
  },
  frequencyOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs
  },
  frequencyChip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.md,
    backgroundColor: colors.divider
  },
  frequencyChipActive: {
    backgroundColor: colors.income
  },
  frequencyText: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  frequencyTextActive: {
    color: colors.textWhite,
    fontWeight: theme.fontWeight.medium
  },
  submitButton: {
    marginTop: theme.spacing.lg,
    backgroundColor: colors.income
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
    maxHeight: '70%'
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
  sourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  sourceItemActive: {
    backgroundColor: colors.income + '10'
  },
  sourceIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md
  },
  sourceLabel: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  sourceCheck: {
    fontSize: 18,
    color: colors.income,
    fontWeight: 'bold'
  }
});
