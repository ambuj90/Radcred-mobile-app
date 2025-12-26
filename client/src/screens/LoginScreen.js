import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';

export const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Please enter a valid email address';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    setGeneralError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Invalid email or password';
      setGeneralError(message);
      
      if (error.response?.status === 401) {
        setGeneralError('Invalid email or password. Please try again.');
      } else if (error.response?.status === 429) {
        setGeneralError('Too many login attempts. Please wait a moment and try again.');
      } else if (!error.response) {
        setGeneralError('Unable to connect to server. Please check your internet connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Reset Password',
      'Password reset functionality will be available soon. Please contact support for assistance.',
      [{ text: 'OK' }]
    );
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
          <Text style={styles.logo}>💰</Text>
          <Text style={styles.title}>US Finance App</Text>
          <Text style={styles.subtitle}>Manage your money wisely</Text>
        </View>

        <View style={styles.form}>
          {generalError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{generalError}</Text>
            </View>
          ) : null}

          <Input
            label="Email Address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setGeneralError('');
              if (errors.email) setErrors(prev => ({ ...prev, email: null }));
            }}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
            leftIcon="📧"
          />

          <Input
            label="Password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setGeneralError('');
              if (errors.password) setErrors(prev => ({ ...prev, password: null }));
            }}
            placeholder="Enter your password"
            secureTextEntry
            autoComplete="password"
            error={errors.password}
            leftIcon="🔒"
          />

          <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.button}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.signUpLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.disclaimer}>
          By signing in, you agree to our Terms of Service and Privacy Policy.
        </Text>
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
    justifyContent: 'center',
    padding: theme.spacing.lg
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxl
  },
  logo: {
    fontSize: 64,
    marginBottom: theme.spacing.md
  },
  title: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.primary,
    marginBottom: theme.spacing.xs
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: theme.spacing.md,
    marginTop: -theme.spacing.sm
  },
  forgotPasswordText: {
    color: colors.primary,
    fontSize: theme.fontSize.sm
  },
  button: {
    marginTop: theme.spacing.sm
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.lg
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border
  },
  dividerText: {
    color: colors.textSecondary,
    paddingHorizontal: theme.spacing.md,
    fontSize: theme.fontSize.sm
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: theme.fontSize.md
  },
  signUpLink: {
    color: colors.primary,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold
  },
  disclaimer: {
    textAlign: 'center',
    color: colors.textLight,
    fontSize: theme.fontSize.xs,
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md
  }
});
