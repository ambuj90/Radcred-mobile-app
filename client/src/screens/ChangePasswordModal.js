import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { userApi } from '../api/userApi';

const PASSWORD_REQUIREMENTS = [
  { key: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { key: 'uppercase', label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { key: 'lowercase', label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
  { key: 'number', label: 'One number', test: (p) => /\d/.test(p) },
  { key: 'special', label: 'One special character (!@#$%^&*)', test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) }
];

export const ChangePasswordScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const getPasswordStrength = () => {
    const passed = PASSWORD_REQUIREMENTS.filter(req => req.test(formData.newPassword)).length;
    if (passed <= 2) return { label: 'Weak', color: colors.error, percent: 20 };
    if (passed <= 3) return { label: 'Fair', color: colors.warning, percent: 50 };
    if (passed <= 4) return { label: 'Good', color: colors.accent, percent: 75 };
    return { label: 'Strong', color: colors.success, percent: 100 };
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else {
      const failedReqs = PASSWORD_REQUIREMENTS.filter(req => !req.test(formData.newPassword));
      if (failedReqs.length > 0) {
        newErrors.newPassword = 'Password does not meet all requirements';
      }
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.currentPassword && formData.newPassword === formData.currentPassword) {
      newErrors.newPassword = 'New password must be different from current password';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      await userApi.changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });

      Alert.alert(
        'Success',
        'Your password has been changed successfully.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password';
      if (message.toLowerCase().includes('current') || message.toLowerCase().includes('incorrect')) {
        setErrors({ currentPassword: 'Current password is incorrect' });
      } else {
        Alert.alert('Error', message);
      }
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Change Password</Text>
      <Text style={styles.subtitle}>Create a strong password to keep your account secure</Text>

      <Card style={styles.formCard}>
        <Input
          label="Current Password"
          value={formData.currentPassword}
          onChangeText={(v) => updateField('currentPassword', v)}
          secureTextEntry={!showPasswords.current}
          error={errors.currentPassword}
          rightIcon={
            <Text 
              onPress={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
              style={styles.showHide}
            >
              {showPasswords.current ? '🙈' : '👁️'}
            </Text>
          }
        />

        <View style={styles.separator} />

        <Input
          label="New Password"
          value={formData.newPassword}
          onChangeText={(v) => updateField('newPassword', v)}
          secureTextEntry={!showPasswords.new}
          error={errors.newPassword}
          rightIcon={
            <Text 
              onPress={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
              style={styles.showHide}
            >
              {showPasswords.new ? '🙈' : '👁️'}
            </Text>
          }
        />

        {formData.newPassword.length > 0 && (
          <View style={styles.strengthSection}>
            <View style={styles.strengthHeader}>
              <Text style={styles.strengthLabel}>Password Strength</Text>
              <Text style={[styles.strengthValue, { color: strength.color }]}>
                {strength.label}
              </Text>
            </View>
            <View style={styles.strengthBar}>
              <View 
                style={[
                  styles.strengthFill, 
                  { width: `${strength.percent}%`, backgroundColor: strength.color }
                ]} 
              />
            </View>

            <View style={styles.requirements}>
              {PASSWORD_REQUIREMENTS.map(req => {
                const passed = req.test(formData.newPassword);
                return (
                  <View key={req.key} style={styles.requirementRow}>
                    <Text style={[styles.requirementIcon, { color: passed ? colors.success : colors.textLight }]}>
                      {passed ? '✓' : '○'}
                    </Text>
                    <Text style={[
                      styles.requirementText,
                      { color: passed ? colors.success : colors.textSecondary }
                    ]}>
                      {req.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <Input
          label="Confirm New Password"
          value={formData.confirmPassword}
          onChangeText={(v) => updateField('confirmPassword', v)}
          secureTextEntry={!showPasswords.confirm}
          error={errors.confirmPassword}
          rightIcon={
            <Text 
              onPress={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
              style={styles.showHide}
            >
              {showPasswords.confirm ? '🙈' : '👁️'}
            </Text>
          }
        />

        {formData.confirmPassword.length > 0 && formData.newPassword === formData.confirmPassword && (
          <View style={styles.matchIndicator}>
            <Text style={styles.matchIcon}>✓</Text>
            <Text style={styles.matchText}>Passwords match</Text>
          </View>
        )}
      </Card>

      <Button
        title="Change Password"
        onPress={handleChangePassword}
        loading={loading}
        style={styles.submitButton}
      />

      <Button
        title="Cancel"
        variant="outline"
        onPress={() => navigation.goBack()}
        style={styles.cancelButton}
      />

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
    marginBottom: theme.spacing.xs
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginBottom: theme.spacing.lg
  },
  formCard: {
    marginBottom: theme.spacing.md
  },
  separator: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: theme.spacing.lg
  },
  showHide: {
    fontSize: 20,
    padding: 4
  },
  strengthSection: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg
  },
  strengthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs
  },
  strengthLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  strengthValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold
  },
  strengthBar: {
    height: 6,
    backgroundColor: colors.divider,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: theme.spacing.md
  },
  strengthFill: {
    height: '100%',
    borderRadius: 3
  },
  requirements: {
    gap: theme.spacing.xs
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  requirementIcon: {
    fontSize: 14,
    marginRight: theme.spacing.sm,
    width: 16
  },
  requirementText: {
    fontSize: theme.fontSize.sm
  },
  matchIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.sm
  },
  matchIcon: {
    fontSize: 16,
    color: colors.success,
    marginRight: theme.spacing.xs
  },
  matchText: {
    fontSize: theme.fontSize.sm,
    color: colors.success
  },
  submitButton: {
    marginTop: theme.spacing.md
  },
  cancelButton: {
    marginTop: theme.spacing.sm
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
