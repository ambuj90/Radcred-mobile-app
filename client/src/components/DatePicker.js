import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Modal, Platform } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { formatDate, parseDate } from '../utils/formatDate';

export const DatePicker = ({
  label,
  value,
  onChangeDate,
  placeholder = 'MM/DD/YYYY',
  error,
  minDate,
  maxDate,
  style
}) => {
  const [focused, setFocused] = useState(false);
  const [displayValue, setDisplayValue] = useState(value ? formatDate(value) : '');

  const handleChange = (text) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    
    if (cleaned.length > 8) {
      cleaned = cleaned.slice(0, 8);
    }
    
    let formatted = '';
    if (cleaned.length > 0) {
      formatted = cleaned.slice(0, 2);
      if (cleaned.length > 2) {
        formatted += '/' + cleaned.slice(2, 4);
        if (cleaned.length > 4) {
          formatted += '/' + cleaned.slice(4, 8);
        }
      }
    }
    
    setDisplayValue(formatted);
    
    if (formatted.length === 10) {
      const date = parseDate(formatted);
      if (date && !isNaN(date.getTime())) {
        let valid = true;
        
        if (minDate && date < new Date(minDate)) {
          valid = false;
        }
        if (maxDate && date > new Date(maxDate)) {
          valid = false;
        }
        
        if (valid) {
          onChangeDate(date);
        }
      }
    }
  };

  const handleBlur = () => {
    setFocused(false);
    if (displayValue.length > 0 && displayValue.length < 10) {
      setDisplayValue(value ? formatDate(value) : '');
    }
  };

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={[styles.inputContainer, focused && styles.focused, error && styles.error]}>
        <Text style={styles.icon}>📅</Text>
        <TextInput
          style={styles.input}
          value={displayValue}
          onChangeText={handleChange}
          placeholder={placeholder}
          placeholderTextColor={colors.textLight}
          keyboardType="number-pad"
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          maxLength={10}
        />
      </View>
      
      {error && <Text style={styles.errorText}>{error}</Text>}
      <Text style={styles.helper}>Format: MM/DD/YYYY</Text>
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
  icon: {
    fontSize: 18,
    marginRight: 8
  },
  input: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary,
    padding: 0
  },
  errorText: {
    fontSize: theme.fontSize.sm,
    color: colors.error,
    marginTop: 4
  },
  helper: {
    fontSize: theme.fontSize.xs,
    color: colors.textLight,
    marginTop: 4
  }
});
