import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, Modal, FlatList, SectionList } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Input } from '../components/Input';
import { CurrencyInput } from '../components/CurrencyInput';
import { DatePicker } from '../components/DatePicker';
import { Button } from '../components/Button';
import { expenseApi } from '../api/expenseApi';

const EXPENSE_CATEGORIES = [
  {
    title: 'Housing',
    icon: '🏠',
    data: [
      { value: 'HOUSING_RENT', label: 'Rent' },
      { value: 'HOUSING_MORTGAGE', label: 'Mortgage' },
      { value: 'HOUSING_PROPERTY_TAX', label: 'Property Tax' },
      { value: 'HOUSING_HOA', label: 'HOA Fees' },
      { value: 'HOUSING_MAINTENANCE', label: 'Maintenance' },
      { value: 'HOUSING_OTHER', label: 'Other Housing' }
    ]
  },
  {
    title: 'Utilities',
    icon: '💡',
    data: [
      { value: 'UTILITIES_ELECTRIC', label: 'Electric' },
      { value: 'UTILITIES_GAS', label: 'Gas' },
      { value: 'UTILITIES_WATER', label: 'Water' },
      { value: 'UTILITIES_INTERNET', label: 'Internet' },
      { value: 'UTILITIES_PHONE', label: 'Phone' },
      { value: 'UTILITIES_TRASH', label: 'Trash' }
    ]
  },
  {
    title: 'Transportation',
    icon: '🚗',
    data: [
      { value: 'TRANSPORT_GAS', label: 'Gas/Fuel' },
      { value: 'TRANSPORT_CAR_PAYMENT', label: 'Car Payment' },
      { value: 'TRANSPORT_INSURANCE', label: 'Auto Insurance' },
      { value: 'TRANSPORT_MAINTENANCE', label: 'Maintenance' },
      { value: 'TRANSPORT_PARKING', label: 'Parking' },
      { value: 'TRANSPORT_PUBLIC', label: 'Public Transit' },
      { value: 'TRANSPORT_RIDESHARE', label: 'Rideshare' }
    ]
  },
  {
    title: 'Food',
    icon: '🍔',
    data: [
      { value: 'FOOD_GROCERIES', label: 'Groceries' },
      { value: 'FOOD_DINING', label: 'Dining Out' },
      { value: 'FOOD_DELIVERY', label: 'Food Delivery' },
      { value: 'FOOD_COFFEE', label: 'Coffee/Drinks' }
    ]
  },
  {
    title: 'Healthcare',
    icon: '🏥',
    data: [
      { value: 'HEALTHCARE_INSURANCE', label: 'Health Insurance' },
      { value: 'HEALTHCARE_DOCTOR', label: 'Doctor Visits' },
      { value: 'HEALTHCARE_DENTAL', label: 'Dental' },
      { value: 'HEALTHCARE_VISION', label: 'Vision' },
      { value: 'HEALTHCARE_PHARMACY', label: 'Pharmacy' }
    ]
  },
  {
    title: 'Shopping',
    icon: '🛍️',
    data: [
      { value: 'SHOPPING_CLOTHING', label: 'Clothing' },
      { value: 'SHOPPING_ELECTRONICS', label: 'Electronics' },
      { value: 'SHOPPING_HOME', label: 'Home Goods' },
      { value: 'SHOPPING_OTHER', label: 'Other Shopping' }
    ]
  },
  {
    title: 'Entertainment',
    icon: '🎬',
    data: [
      { value: 'ENTERTAINMENT_STREAMING', label: 'Streaming' },
      { value: 'ENTERTAINMENT_MOVIES', label: 'Movies' },
      { value: 'ENTERTAINMENT_GAMES', label: 'Games' },
      { value: 'ENTERTAINMENT_HOBBIES', label: 'Hobbies' },
      { value: 'ENTERTAINMENT_EVENTS', label: 'Events' }
    ]
  },
  {
    title: 'Subscriptions',
    icon: '📱',
    data: [
      { value: 'SUBSCRIPTIONS_SOFTWARE', label: 'Software' },
      { value: 'SUBSCRIPTIONS_MEMBERSHIP', label: 'Memberships' },
      { value: 'SUBSCRIPTIONS_NEWS', label: 'News/Magazines' }
    ]
  },
  {
    title: 'Other',
    icon: '📦',
    data: [
      { value: 'PERSONAL_GROOMING', label: 'Grooming' },
      { value: 'PERSONAL_GYM', label: 'Gym' },
      { value: 'PETS_FOOD', label: 'Pet Food' },
      { value: 'PETS_VET', label: 'Pet Vet' },
      { value: 'GIVING_CHARITY', label: 'Charity' },
      { value: 'FINANCIAL_FEES', label: 'Bank Fees' },
      { value: 'OTHER_MISC', label: 'Miscellaneous' }
    ]
  }
];

const PAYMENT_METHODS = [
  { value: 'CASH', label: 'Cash', icon: '💵' },
  { value: 'DEBIT_CARD', label: 'Debit Card', icon: '💳' },
  { value: 'CREDIT_CARD', label: 'Credit Card', icon: '💳' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer', icon: '🏦' },
  { value: 'CHECK', label: 'Check', icon: '📝' },
  { value: 'DIGITAL_WALLET', label: 'Digital Wallet', icon: '📱' },
  { value: 'OTHER', label: 'Other', icon: '💰' }
];

export const AddExpenseScreen = ({ navigation, route }) => {
  const editItem = route?.params?.item;
  const isEditing = !!editItem;

  const [formData, setFormData] = useState({
    amount: editItem?.amount || 0,
    category: editItem?.category || '',
    description: editItem?.description || '',
    date: editItem?.date ? new Date(editItem.date) : new Date(),
    paymentMethod: editItem?.paymentMethod || 'DEBIT_CARD',
    isRecurring: editItem?.isRecurring || false,
    recurringFrequency: editItem?.recurringFrequency || 'monthly'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const findCategory = (value) => {
    for (const group of EXPENSE_CATEGORIES) {
      const found = group.data.find(c => c.value === value);
      if (found) return { ...found, groupIcon: group.icon };
    }
    return null;
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }
    
    if (!formData.category) {
      newErrors.category = 'Please select a category';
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
        category: formData.category,
        description: formData.description.trim() || undefined,
        date: formData.date.toISOString(),
        paymentMethod: formData.paymentMethod,
        isRecurring: formData.isRecurring,
        ...(formData.isRecurring && { recurringFrequency: formData.recurringFrequency })
      };

      if (isEditing) {
        await expenseApi.updateExpense(editItem._id, data);
        Alert.alert('Success', 'Expense updated successfully');
      } else {
        await expenseApi.addExpense(data);
        Alert.alert('Success', 'Expense added successfully');
      }
      
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = findCategory(formData.category);
  const selectedPayment = PAYMENT_METHODS.find(p => p.value === formData.paymentMethod);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{isEditing ? 'Edit Expense' : 'Add Expense'}</Text>
      <Text style={styles.subtitle}>Record your expense</Text>

      <View style={styles.form}>
        <CurrencyInput
          label="Amount"
          value={formData.amount}
          onChangeValue={(v) => updateField('amount', v)}
          error={errors.amount}
        />

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Category</Text>
          <TouchableOpacity
            style={[styles.picker, errors.category && styles.pickerError]}
            onPress={() => setShowCategoryPicker(true)}
          >
            {selectedCategory ? (
              <View style={styles.pickerValue}>
                <Text style={styles.pickerIcon}>{selectedCategory.groupIcon}</Text>
                <Text style={styles.pickerText}>{selectedCategory.label}</Text>
              </View>
            ) : (
              <Text style={styles.pickerPlaceholder}>Select category</Text>
            )}
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>
          {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}
        </View>

        <Input
          label="Description (Optional)"
          value={formData.description}
          onChangeText={(v) => updateField('description', v)}
          placeholder="e.g., Grocery shopping at Walmart"
          multiline
        />

        <DatePicker
          label="Date"
          value={formData.date}
          onChangeDate={(v) => updateField('date', v)}
          error={errors.date}
          maxDate={new Date()}
        />

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Payment Method</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowPaymentPicker(true)}
          >
            <View style={styles.pickerValue}>
              <Text style={styles.pickerIcon}>{selectedPayment?.icon}</Text>
              <Text style={styles.pickerText}>{selectedPayment?.label}</Text>
            </View>
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchLabel}>Recurring Expense</Text>
            <Text style={styles.switchDescription}>This expense repeats regularly</Text>
          </View>
          <Switch
            value={formData.isRecurring}
            onValueChange={(v) => updateField('isRecurring', v)}
            trackColor={{ false: colors.border, true: colors.expense }}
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
          title={isEditing ? 'Update Expense' : 'Add Expense'}
          onPress={handleSubmit}
          loading={loading}
          variant="danger"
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
            <SectionList
              sections={EXPENSE_CATEGORIES}
              keyExtractor={(item) => item.value}
              renderSectionHeader={({ section }) => (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionIcon}>{section.icon}</Text>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                </View>
              )}
              renderItem={({ item, section }) => (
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
                  <Text style={styles.categoryLabel}>{item.label}</Text>
                  {formData.category === item.value && (
                    <Text style={styles.categoryCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showPaymentPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPaymentPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentSmall}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Payment Method</Text>
              <TouchableOpacity onPress={() => setShowPaymentPicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={PAYMENT_METHODS}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.paymentItem,
                    formData.paymentMethod === item.value && styles.paymentItemActive
                  ]}
                  onPress={() => {
                    updateField('paymentMethod', item.value);
                    setShowPaymentPicker(false);
                  }}
                >
                  <Text style={styles.paymentIcon}>{item.icon}</Text>
                  <Text style={styles.paymentLabel}>{item.label}</Text>
                  {formData.paymentMethod === item.value && (
                    <Text style={styles.paymentCheck}>✓</Text>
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
    backgroundColor: colors.expense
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
    maxHeight: '80%'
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: colors.background
  },
  sectionIcon: {
    fontSize: 20,
    marginRight: theme.spacing.sm
  },
  sectionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    paddingLeft: theme.spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  categoryItemActive: {
    backgroundColor: colors.expense + '10'
  },
  categoryLabel: {
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  categoryCheck: {
    fontSize: 18,
    color: colors.expense,
    fontWeight: 'bold'
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  paymentItemActive: {
    backgroundColor: colors.primary + '10'
  },
  paymentIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md
  },
  paymentLabel: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  paymentCheck: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold'
  }
});
