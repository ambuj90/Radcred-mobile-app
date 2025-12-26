import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity, Linking } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { DatePicker } from '../components/DatePicker';
import { Checkbox } from '../components/Checkbox';
import { useAuth } from '../context/AuthContext';

export const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    dateOfBirth: null,
    agreeToTerms: false,
    agreeToPrivacy: false
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setGeneralError('');
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const calculateAge = (dob) => {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const validatePassword = (password) => {
    const requirements = [];
    if (password.length < 8) requirements.push('at least 8 characters');
    if (!/[A-Z]/.test(password)) requirements.push('one uppercase letter');
    if (!/[a-z]/.test(password)) requirements.push('one lowercase letter');
    if (!/[0-9]/.test(password)) requirements.push('one number');
    return requirements;
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      const passwordIssues = validatePassword(formData.password);
      if (passwordIssues.length > 0) {
        newErrors.password = `Password must contain ${passwordIssues.join(', ')}`;
      }
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.phone) {
      const phoneDigits = formData.phone.replace(/\D/g, '');
      if (!/^1[2-9]\d{9}$/.test(phoneDigits) && !/^\+1[2-9]\d{9}$/.test(formData.phone)) {
        newErrors.phone = 'Please enter a valid US phone number (+1XXXXXXXXXX)';
      }
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    } else {
      const age = calculateAge(new Date(formData.dateOfBirth));
      if (age < 18) {
        newErrors.dateOfBirth = 'You must be at least 18 years old to use this app';
      } else if (age > 120) {
        newErrors.dateOfBirth = 'Please enter a valid date of birth';
      }
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the Terms of Service';
    }

    if (!formData.agreeToPrivacy) {
      newErrors.agreeToPrivacy = 'You must agree to the Privacy Policy';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    setGeneralError('');
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        phone: formData.phone ? formData.phone.trim() : undefined,
        dateOfBirth: formData.dateOfBirth
      });
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      
      if (error.response?.status === 409 || message.toLowerCase().includes('exists')) {
        setErrors(prev => ({ ...prev, email: 'An account with this email already exists' }));
      } else if (error.response?.status === 400) {
        setGeneralError(message);
      } else if (!error.response) {
        setGeneralError('Unable to connect to server. Please check your internet connection.');
      } else {
        setGeneralError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const openTerms = () => {
    Alert.alert('Terms of Service', 'Terms of Service will be available at launch.');
  };

  const openPrivacy = () => {
    Alert.alert('Privacy Policy', 'Privacy Policy will be available at launch.');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join US Finance App today</Text>
        </View>

        <View style={styles.form}>
          {generalError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{generalError}</Text>
            </View>
          ) : null}

          <View style={styles.row}>
            <Input
              label="First Name"
              value={formData.firstName}
              onChangeText={(v) => updateField('firstName', v)}
              placeholder="John"
              autoCapitalize="words"
              autoComplete="given-name"
              error={errors.firstName}
              style={styles.halfInput}
            />
            <Input
              label="Last Name"
              value={formData.lastName}
              onChangeText={(v) => updateField('lastName', v)}
              placeholder="Doe"
              autoCapitalize="words"
              autoComplete="family-name"
              error={errors.lastName}
              style={styles.halfInput}
            />
          </View>

          <Input
            label="Email Address"
            value={formData.email}
            onChangeText={(v) => updateField('email', v)}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
          />

          <Input
            label="Phone Number (Optional)"
            value={formData.phone}
            onChangeText={(v) => updateField('phone', v)}
            placeholder="+1 (212) 555-1234"
            keyboardType="phone-pad"
            autoComplete="tel"
            error={errors.phone}
            helper="US format: +1XXXXXXXXXX"
          />

          <DatePicker
            label="Date of Birth"
            value={formData.dateOfBirth}
            onChangeDate={(v) => updateField('dateOfBirth', v)}
            error={errors.dateOfBirth}
            maxDate={new Date()}
          />

          <View style={styles.passwordSection}>
            <Input
              label="Password"
              value={formData.password}
              onChangeText={(v) => updateField('password', v)}
              placeholder="Create a strong password"
              secureTextEntry
              autoComplete="new-password"
              error={errors.password}
            />
            <View style={styles.passwordRequirements}>
              <Text style={styles.requirementsTitle}>Password must contain:</Text>
              <Text style={[styles.requirement, formData.password.length >= 8 && styles.requirementMet]}>
                {formData.password.length >= 8 ? '✓' : '○'} At least 8 characters
              </Text>
              <Text style={[styles.requirement, /[A-Z]/.test(formData.password) && styles.requirementMet]}>
                {/[A-Z]/.test(formData.password) ? '✓' : '○'} One uppercase letter
              </Text>
              <Text style={[styles.requirement, /[a-z]/.test(formData.password) && styles.requirementMet]}>
                {/[a-z]/.test(formData.password) ? '✓' : '○'} One lowercase letter
              </Text>
              <Text style={[styles.requirement, /[0-9]/.test(formData.password) && styles.requirementMet]}>
                {/[0-9]/.test(formData.password) ? '✓' : '○'} One number
              </Text>
            </View>
          </View>

          <Input
            label="Confirm Password"
            value={formData.confirmPassword}
            onChangeText={(v) => updateField('confirmPassword', v)}
            placeholder="Re-enter your password"
            secureTextEntry
            autoComplete="new-password"
            error={errors.confirmPassword}
          />

          <View style={styles.agreementSection}>
            <Checkbox
              label={
                <Text>
                  I agree to the{' '}
                  <Text style={styles.link} onPress={openTerms}>Terms of Service</Text>
                </Text>
              }
              checked={formData.agreeToTerms}
              onToggle={() => updateField('agreeToTerms', !formData.agreeToTerms)}
              error={errors.agreeToTerms}
            />

            <Checkbox
              label={
                <Text>
                  I agree to the{' '}
                  <Text style={styles.link} onPress={openPrivacy}>Privacy Policy</Text>
                </Text>
              }
              checked={formData.agreeToPrivacy}
              onToggle={() => updateField('agreeToPrivacy', !formData.agreeToPrivacy)}
              error={errors.agreeToPrivacy}
            />
          </View>

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            disabled={loading}
            style={styles.button}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.signInLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.lg
  },
  header: {
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.md
  },
  backButton: {
    marginBottom: theme.spacing.md
  },
  backButtonText: {
    color: colors.primary,
    fontSize: theme.fontSize.md
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.primary,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: 'center'
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadow.md
  },
  errorBanner: {
    backgroundColor: colors.error + '15',
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.error
  },
  errorBannerText: {
    color: colors.error,
    fontSize: theme.fontSize.sm
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.sm
  },
  halfInput: {
    flex: 1
  },
  passwordSection: {
    marginBottom: theme.spacing.sm
  },
  passwordRequirements: {
    marginTop: -theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs
  },
  requirementsTitle: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginBottom: 4
  },
  requirement: {
    fontSize: theme.fontSize.xs,
    color: colors.textLight,
    marginLeft: theme.spacing.sm
  },
  requirementMet: {
    color: colors.success
  },
  agreementSection: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm
  },
  link: {
    color: colors.primary,
    textDecorationLine: 'underline'
  },
  button: {
    marginTop: theme.spacing.md
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.lg
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: theme.fontSize.md
  },
  signInLink: {
    color: colors.primary,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold
  }
});
