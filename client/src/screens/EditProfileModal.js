import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, FlatList } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api/userApi';

const US_STATES = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'DC', label: 'District of Columbia' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' }
];

const EMPLOYMENT_TYPES = [
  { value: 'full_time', label: 'Full-time Employee' },
  { value: 'part_time', label: 'Part-time Employee' },
  { value: 'self_employed', label: 'Self-employed' },
  { value: 'contractor', label: 'Contractor/Freelance' },
  { value: 'retired', label: 'Retired' },
  { value: 'unemployed', label: 'Unemployed' },
  { value: 'student', label: 'Student' }
];

const PAY_FREQUENCIES = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-weekly (Every 2 weeks)' },
  { value: 'semimonthly', label: 'Semi-monthly (Twice a month)' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'annually', label: 'Annually' }
];

export const EditProfileScreen = ({ navigation, route }) => {
  const section = route?.params?.section || 'personal';
  const { user, refreshUser } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showEmploymentPicker, setShowEmploymentPicker] = useState(false);
  const [showPayFreqPicker, setShowPayFreqPicker] = useState(false);

  const [personalData, setPersonalData] = useState({
    firstName: '',
    lastName: '',
    phone: ''
  });

  const [addressData, setAddressData] = useState({
    street: '',
    unit: '',
    city: '',
    state: '',
    zipCode: ''
  });

  const [employmentData, setEmploymentData] = useState({
    type: '',
    employerName: '',
    annualIncome: '',
    payFrequency: ''
  });

  useEffect(() => {
    if (user) {
      setPersonalData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || ''
      });
      setAddressData({
        street: user.address?.street || '',
        unit: user.address?.unit || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        zipCode: user.address?.zipCode || ''
      });
      setEmploymentData({
        type: user.employment?.type || '',
        employerName: user.employment?.employerName || '',
        annualIncome: user.employment?.annualIncome?.toString() || '',
        payFrequency: user.employment?.payFrequency || ''
      });
    }
  }, [user]);

  const formatPhoneInput = (text) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 1) return cleaned;
    if (cleaned.startsWith('1')) {
      if (cleaned.length <= 4) return `+1 (${cleaned.slice(1)}`;
      if (cleaned.length <= 7) return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4)}`;
      return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 11)}`;
    }
    if (cleaned.length <= 3) return `+1 (${cleaned}`;
    if (cleaned.length <= 6) return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
    return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };

  const validatePhone = (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length === 10 || (cleaned.length === 11 && cleaned.startsWith('1'));
  };

  const validateZipCode = (zip) => {
    return /^\d{5}(-\d{4})?$/.test(zip);
  };

  const validate = () => {
    const newErrors = {};

    if (section === 'personal') {
      if (!personalData.firstName.trim()) newErrors.firstName = 'First name is required';
      if (!personalData.lastName.trim()) newErrors.lastName = 'Last name is required';
      if (personalData.phone && !validatePhone(personalData.phone)) {
        newErrors.phone = 'Invalid US phone number format';
      }
    }

    if (section === 'address') {
      if (addressData.street || addressData.city || addressData.state || addressData.zipCode) {
        if (!addressData.street.trim()) newErrors.street = 'Street address is required';
        if (!addressData.city.trim()) newErrors.city = 'City is required';
        if (!addressData.state) newErrors.state = 'State is required';
        if (!addressData.zipCode) {
          newErrors.zipCode = 'ZIP code is required';
        } else if (!validateZipCode(addressData.zipCode)) {
          newErrors.zipCode = 'Invalid ZIP code format (12345 or 12345-6789)';
        }
      }
    }

    if (section === 'employment') {
      if (employmentData.annualIncome && isNaN(parseFloat(employmentData.annualIncome))) {
        newErrors.annualIncome = 'Invalid income amount';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      let updateData = {};

      if (section === 'personal') {
        updateData = {
          firstName: personalData.firstName.trim(),
          lastName: personalData.lastName.trim(),
          phone: personalData.phone.replace(/\D/g, '')
        };
      } else if (section === 'address') {
        updateData = {
          address: {
            street: addressData.street.trim(),
            unit: addressData.unit.trim(),
            city: addressData.city.trim(),
            state: addressData.state,
            zipCode: addressData.zipCode.trim()
          }
        };
      } else if (section === 'employment') {
        updateData = {
          employment: {
            type: employmentData.type,
            employerName: employmentData.employerName.trim(),
            annualIncome: employmentData.annualIncome ? parseFloat(employmentData.annualIncome) : null,
            payFrequency: employmentData.payFrequency
          }
        };
      }

      await userApi.updateProfile(updateData);
      await refreshUser?.();
      Alert.alert('Success', 'Profile updated successfully');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const selectedState = US_STATES.find(s => s.value === addressData.state);
  const selectedEmployment = EMPLOYMENT_TYPES.find(e => e.value === employmentData.type);
  const selectedPayFreq = PAY_FREQUENCIES.find(p => p.value === employmentData.payFrequency);

  const getSectionTitle = () => {
    switch (section) {
      case 'personal': return 'Edit Personal Information';
      case 'address': return 'Edit Address';
      case 'employment': return 'Edit Employment';
      default: return 'Edit Profile';
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{getSectionTitle()}</Text>

      {section === 'personal' && (
        <Card style={styles.formCard}>
          <Input
            label="First Name"
            value={personalData.firstName}
            onChangeText={(v) => setPersonalData(prev => ({ ...prev, firstName: v }))}
            error={errors.firstName}
          />
          <Input
            label="Last Name"
            value={personalData.lastName}
            onChangeText={(v) => setPersonalData(prev => ({ ...prev, lastName: v }))}
            error={errors.lastName}
          />
          <Input
            label="Phone Number"
            value={formatPhoneInput(personalData.phone)}
            onChangeText={(v) => setPersonalData(prev => ({ ...prev, phone: v.replace(/\D/g, '') }))}
            placeholder="+1 (555) 123-4567"
            keyboardType="phone-pad"
            error={errors.phone}
          />
        </Card>
      )}

      {section === 'address' && (
        <Card style={styles.formCard}>
          <Input
            label="Street Address"
            value={addressData.street}
            onChangeText={(v) => setAddressData(prev => ({ ...prev, street: v }))}
            placeholder="123 Main Street"
            error={errors.street}
          />
          <Input
            label="Unit/Apt (Optional)"
            value={addressData.unit}
            onChangeText={(v) => setAddressData(prev => ({ ...prev, unit: v }))}
            placeholder="Apt 4B"
          />
          <Input
            label="City"
            value={addressData.city}
            onChangeText={(v) => setAddressData(prev => ({ ...prev, city: v }))}
            error={errors.city}
          />

          <Text style={styles.inputLabel}>State</Text>
          <TouchableOpacity
            style={[styles.picker, errors.state && styles.pickerError]}
            onPress={() => setShowStatePicker(true)}
          >
            <Text style={selectedState ? styles.pickerText : styles.pickerPlaceholder}>
              {selectedState?.label || 'Select state'}
            </Text>
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>
          {errors.state && <Text style={styles.errorText}>{errors.state}</Text>}

          <Input
            label="ZIP Code"
            value={addressData.zipCode}
            onChangeText={(v) => setAddressData(prev => ({ ...prev, zipCode: v.replace(/[^\d-]/g, '') }))}
            placeholder="12345"
            keyboardType="number-pad"
            maxLength={10}
            error={errors.zipCode}
          />
        </Card>
      )}

      {section === 'employment' && (
        <Card style={styles.formCard}>
          <Text style={styles.inputLabel}>Employment Type</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowEmploymentPicker(true)}
          >
            <Text style={selectedEmployment ? styles.pickerText : styles.pickerPlaceholder}>
              {selectedEmployment?.label || 'Select employment type'}
            </Text>
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>

          <Input
            label="Employer Name"
            value={employmentData.employerName}
            onChangeText={(v) => setEmploymentData(prev => ({ ...prev, employerName: v }))}
            placeholder="Company name"
          />

          <Input
            label="Annual Income ($)"
            value={employmentData.annualIncome}
            onChangeText={(v) => setEmploymentData(prev => ({ ...prev, annualIncome: v.replace(/[^\d]/g, '') }))}
            placeholder="75000"
            keyboardType="number-pad"
            error={errors.annualIncome}
          />

          <Text style={styles.inputLabel}>Pay Frequency</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowPayFreqPicker(true)}
          >
            <Text style={selectedPayFreq ? styles.pickerText : styles.pickerPlaceholder}>
              {selectedPayFreq?.label || 'Select pay frequency'}
            </Text>
            <Text style={styles.pickerArrow}>▼</Text>
          </TouchableOpacity>
        </Card>
      )}

      <Button
        title="Save Changes"
        onPress={handleSave}
        loading={loading}
        style={styles.saveButton}
      />

      <Button
        title="Cancel"
        variant="outline"
        onPress={() => navigation.goBack()}
        style={styles.cancelButton}
      />

      <Modal
        visible={showStatePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowStatePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select State</Text>
              <TouchableOpacity onPress={() => setShowStatePicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={US_STATES}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.listItem,
                    addressData.state === item.value && styles.listItemActive
                  ]}
                  onPress={() => {
                    setAddressData(prev => ({ ...prev, state: item.value }));
                    setShowStatePicker(false);
                  }}
                >
                  <Text style={styles.listItemText}>{item.label}</Text>
                  {addressData.state === item.value && (
                    <Text style={styles.listItemCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showEmploymentPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEmploymentPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentSmall}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Employment Type</Text>
              <TouchableOpacity onPress={() => setShowEmploymentPicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            {EMPLOYMENT_TYPES.map(item => (
              <TouchableOpacity
                key={item.value}
                style={[
                  styles.listItem,
                  employmentData.type === item.value && styles.listItemActive
                ]}
                onPress={() => {
                  setEmploymentData(prev => ({ ...prev, type: item.value }));
                  setShowEmploymentPicker(false);
                }}
              >
                <Text style={styles.listItemText}>{item.label}</Text>
                {employmentData.type === item.value && (
                  <Text style={styles.listItemCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showPayFreqPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPayFreqPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentSmall}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pay Frequency</Text>
              <TouchableOpacity onPress={() => setShowPayFreqPicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            {PAY_FREQUENCIES.map(item => (
              <TouchableOpacity
                key={item.value}
                style={[
                  styles.listItem,
                  employmentData.payFrequency === item.value && styles.listItemActive
                ]}
                onPress={() => {
                  setEmploymentData(prev => ({ ...prev, payFrequency: item.value }));
                  setShowPayFreqPicker(false);
                }}
              >
                <Text style={styles.listItemText}>{item.label}</Text>
                {employmentData.payFrequency === item.value && (
                  <Text style={styles.listItemCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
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
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.lg
  },
  formCard: {
    marginBottom: theme.spacing.md
  },
  inputLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: 6,
    marginTop: theme.spacing.md
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    backgroundColor: colors.surface,
    height: 48
  },
  pickerError: {
    borderColor: colors.error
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
  saveButton: {
    marginTop: theme.spacing.md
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
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  listItemActive: {
    backgroundColor: colors.primary + '10'
  },
  listItemText: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  listItemCheck: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold'
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
