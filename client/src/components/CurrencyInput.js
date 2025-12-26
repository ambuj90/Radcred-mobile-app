import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';

export const CurrencyInput = ({
  label,
  value,
  onChangeValue,
  placeholder = '0.00',
  error,
  style
}) => {
  const [focused, setFocused] = useState(false);
  const [displayValue, setDisplayValue] = useState(
    value ? value.toFixed(2) : ''
  );

  const handleChange = (text) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    
    let formatted = parts[0];
    if (parts.length > 1) {
      formatted += '.' + parts[1].slice(0, 2);
    }
    
    setDisplayValue(formatted);
    
    const numericValue = parseFloat(formatted) || 0;
    onChangeValue(numericValue);
  };

  const handleBlur = () => {
    setFocused(false);
    if (displayValue) {
      const num = parseFloat(displayValue) || 0;
      setDisplayValue(num.toFixed(2));
    }
  };

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={[styles.inputContainer, focused && styles.focused, error && styles.error]}>
        <Text style={styles.prefix}>$</Text>
        <TextInput
          style={styles.input}
          value={displayValue}
          onChangeText={handleChange}
          placeholder={placeholder}
          placeholderTextColor={colors.textLight}
          keyboardType="decimal-pad"
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
        />
        <Text style={styles.suffix}>USD</Text>
      </View>
      
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md
  },
  label: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: 6
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    height: 48
  },
  focused: {
    borderColor: colors.primary,
    borderWidth: 2
  },
  error: {
    borderColor: colors.error
  },
  prefix: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginRight: 4
  },
  input: {
    flex: 1,
    fontSize: theme.fontSize.lg,
    color: colors.textPrimary,
    padding: 0
  },
  suffix: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginLeft: 8
  },
  errorText: {
    fontSize: theme.fontSize.sm,
    color: colors.error,
    marginTop: 4
  }
});
