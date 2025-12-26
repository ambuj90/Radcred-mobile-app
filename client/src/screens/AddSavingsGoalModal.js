import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, FlatList } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Input } from '../components/Input';
import { CurrencyInput } from '../components/CurrencyInput';
import { DatePicker } from '../components/DatePicker';
import { Button } from '../components/Button';
import { savingsApi } from '../api/savingsApi';

const SAVINGS_CATEGORIES = [
  { value: 'EMERGENCY_FUND', label: 'Emergency Fund', icon: '🆘', description: '3-6 months of expenses' },
  { value: 'RETIREMENT_401K', label: '401(k)', icon: '👴', description: 'Employer-sponsored retirement' },
  { value: 'RETIREMENT_IRA', label: 'Traditional IRA', icon: '🏦', description: 'Tax-deferred retirement' },
  { value: 'RETIREMENT_ROTH_IRA', label: 'Roth IRA', icon: '💎', description: 'Tax-free growth retirement' },
  { value: 'HSA', label: 'HSA', icon: '🏥', description: 'Health Savings Account' },
  { value: 'COLLEGE_529', label: '529 Plan', icon: '🎓', description: 'Education savings' },
  { value: 'HOME_DOWN_PAYMENT', label: 'Home Down Payment', icon: '🏠', description: 'House purchase fund' },
  { value: 'VACATION', label: 'Vacation', icon: '✈️', description: 'Travel and vacation fund' },
  { value: 'CAR', label: 'Car Purchase', icon: '🚗', description: 'Vehicle down payment' },
  { value: 'WEDDING', label: 'Wedding', icon: '💒', description: 'Wedding expenses' },
  { value: 'INVESTMENT', label: 'Investment', icon: '📈', description: 'General investment fund' },
  { value: 'BUSINESS', label: 'Business', icon: '🏢', description: 'Business startup/expansion' },
  { value: 'OTHER', label: 'Other', icon: '🎯', description: 'Custom savings goal' }
];

const PRIORITY_OPTIONS = [
  { value: 'HIGH', label: 'High', color: colors.error, description: 'Critical priority' },
  { value: 'MEDIUM', label: 'Medium', color: colors.warning, description: 'Important but flexible' },
  { value: 'LOW', label: 'Low', color: colors.success, description: 'Nice to have' }
];

export const AddSavingsGoalScreen = ({ navigation, route }) => {
  const editItem = route?.params?.goal;
  const isEditing = !!editItem;

  const [formData, setFormData] = useState({
    name: editItem?.name || '',
    category: editItem?.category || '',
    targetAmount: editItem?.targetAmount || 0,
    currentAmount: editItem?.currentAmount || 0,
    targetDate: editItem?.targetDate ? new Date(editItem.targetDate) : null,
    monthlyContribution: editItem?.monthlyContribution || 0,
    priority: editItem?.priority || 'MEDIUM'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Please enter a goal name';
    }
    
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }
    
    if (!formData.targetAmount || formData.targetAmount <= 0) {
      newErrors.targetAmount = 'Please enter a valid target amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const data = {
        name: formData.name.trim(),
        category: formData.category,
        targetAmount: formData.targetAmount,
        currentAmount: formData.currentAmount || 0,
        monthlyContribution: formData.monthlyContribution || 0,
        priority: formData.priority,
        ...(formData.targetDate && { targetDate: formData.targetDate.toISOString() })
      };

      if (isEditing) {
        await savingsApi.updateGoal(editItem._id, data);
        Alert.alert('Success', 'Goal updated successfully');
      } else {
        await savingsApi.createGoal(data);
        Alert.alert('Success', 'Goal created successfully');
      }
      
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to save goal');
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = SAVINGS_CATEGORIES.find(c => c.value === formData.category);
  const selectedPriority = PRIORITY_OPTIONS.find(p => p.value === formData.priority);

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{isEditing ? 'Edit Goal' : 'Create Savings Goal'}</Text>
      <Text style={styles.subtitle}>Set up your financial goal</Text>

      <View style={styles.form}>
        <Input
          label="Goal Name"
          value={formData.name}
          onChangeText={(v) => updateField('name', v)}
          placeholder="e.g., Emergency Fund, Vacation to Hawaii"
          error={errors.name}
        />

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Category</Text>
          <TouchableOpacity
            style={[styles.picker, errors.category && styles.pickerError]}
            onPress={() => setShowCategoryPicker(true)}
          >
            {selectedCategory ? (
              <View style={styles.pickerValue}>
                <Text style={styles.pickerIcon}>{selectedCategory.icon}</Text>
                <View>
                  <Text style={styles.pickerText}>{selectedCategory.label}</Text>
                  <Text style={styles.pickerDescription}>{selectedCategory.description}</Text>
                </View>
              </View>
            ) : (
              <Text style={styles.pickerPlaceholder}>Select category</Text>
            )}
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>
          {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}
        </View>

        <CurrencyInput
          label="Target Amount"
          value={formData.targetAmount}
          onChangeValue={(v) => updateField('targetAmount', v)}
          error={errors.targetAmount}
        />

        <CurrencyInput
          label="Current Amount (Optional)"
          value={formData.currentAmount}
          onChangeValue={(v) => updateField('currentAmount', v)}
          placeholder="Starting balance"
        />

        <CurrencyInput
          label="Monthly Contribution (Optional)"
          value={formData.monthlyContribution}
          onChangeValue={(v) => updateField('monthlyContribution', v)}
          placeholder="How much to save monthly"
        />

        <DatePicker
          label="Target Date (Optional)"
          value={formData.targetDate}
          onChangeDate={(v) => updateField('targetDate', v)}
          minDate={minDate}
          placeholder="When do you want to reach this goal?"
        />

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Priority</Text>
          <View style={styles.priorityOptions}>
            {PRIORITY_OPTIONS.map(priority => (
              <TouchableOpacity
                key={priority.value}
                style={[
                  styles.priorityChip,
                  formData.priority === priority.value && { 
                    backgroundColor: priority.color,
                    borderColor: priority.color
                  }
                ]}
                onPress={() => updateField('priority', priority.value)}
              >
                <Text style={[
                  styles.priorityText,
                  formData.priority === priority.value && styles.priorityTextActive
                ]}>
                  {priority.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Button
          title={isEditing ? 'Update Goal' : 'Create Goal'}
          onPress={handleSubmit}
          loading={loading}
          variant="success"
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
        visible={showCategoryPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={SAVINGS_CATEGORIES}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryItem,
                    formData.category === item.value && styles.categoryItemActive
                  ]}
                  onPress={() => {
                    updateField('category', item.value);
                    setShowCategoryPicker(false);
                  }}
                >
                  <Text style={styles.categoryIcon}>{item.icon}</Text>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryLabel}>{item.label}</Text>
                    <Text style={styles.categoryDescription}>{item.description}</Text>
                  </View>
                  {formData.category === item.value && (
                    <Text style={styles.categoryCheck}>✓</Text>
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
    minHeight: 56
  },
  pickerError: {
    borderColor: colors.error
  },
  pickerValue: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  pickerIcon: {
    fontSize: 24,
    marginRight: theme.spacing.sm
  },
  pickerText: {
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  pickerDescription: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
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
  priorityOptions: {
    flexDirection: 'row',
    gap: theme.spacing.sm
  },
  priorityChip: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center'
  },
  priorityText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textSecondary
  },
  priorityTextActive: {
    color: colors.textWhite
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
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  categoryItemActive: {
    backgroundColor: colors.savings + '10'
  },
  categoryIcon: {
    fontSize: 28,
    marginRight: theme.spacing.md
  },
  categoryInfo: {
    flex: 1
  },
  categoryLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  categoryDescription: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  categoryCheck: {
    fontSize: 18,
    color: colors.savings,
    fontWeight: 'bold'
  }
});
