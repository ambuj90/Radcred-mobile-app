import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';

export const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  helper,
  leftIcon,
  rightIcon,
  onRightIconPress,
  multiline,
  numberOfLines,
  editable = true,
  style
}) => {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const inputStyles = [
    styles.input,
    focused && styles.inputFocused,
    error && styles.inputError,
    !editable && styles.inputDisabled,
    leftIcon && styles.inputWithLeftIcon,
    multiline && styles.multiline
  ];

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={styles.inputContainer}>
        {leftIcon && <Text style={styles.leftIcon}>{leftIcon}</Text>}
        
        <TextInput
          style={inputStyles}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textLight}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={editable}
        />
        
        {secureTextEntry && (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Text>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
          </TouchableOpacity>
        )}
        
        {rightIcon && !secureTextEntry && (
          <TouchableOpacity style={styles.rightIcon} onPress={onRightIconPress}>
            <Text>{rightIcon}</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {error && <Text style={styles.error}>{error}</Text>}
      {helper && !error && <Text style={styles.helper}>{helper}</Text>}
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
    alignItems: 'center'
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  inputFocused: {
    borderColor: colors.primary,
    borderWidth: 2
  },
  inputError: {
    borderColor: colors.error
  },
  inputDisabled: {
    backgroundColor: colors.divider,
    color: colors.textLight
  },
  inputWithLeftIcon: {
    paddingLeft: 44
  },
  multiline: {
    height: 100,
    paddingTop: theme.spacing.sm,
    textAlignVertical: 'top'
  },
  leftIcon: {
    position: 'absolute',
    left: 12,
    fontSize: 20,
    zIndex: 1
  },
  rightIcon: {
    position: 'absolute',
    right: 12,
    padding: 4
  },
  error: {
    fontSize: theme.fontSize.sm,
    color: colors.error,
    marginTop: 4
  },
  helper: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 4
  }
});
