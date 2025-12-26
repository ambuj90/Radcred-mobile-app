import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  style
}) => {
  const buttonStyles = [
    styles.button,
    styles[variant],
    styles[size],
    disabled && styles.disabled,
    style
  ];

  const textStyles = [
    styles.text,
    styles[`${variant}Text`],
    styles[`${size}Text`],
    disabled && styles.disabledText
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.textWhite : colors.primary} />
      ) : (
        <>
          {icon && <Text style={styles.icon}>{icon}</Text>}
          <Text style={textStyles}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.md
  },
  primary: {
    backgroundColor: colors.primary
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border
  },
  danger: {
    backgroundColor: colors.error
  },
  success: {
    backgroundColor: colors.success
  },
  small: {
    paddingVertical: 8,
    paddingHorizontal: 16
  },
  medium: {
    paddingVertical: 12,
    paddingHorizontal: 24
  },
  large: {
    paddingVertical: 16,
    paddingHorizontal: 32
  },
  disabled: {
    backgroundColor: colors.disabled,
    borderColor: colors.disabled
  },
  text: {
    fontWeight: theme.fontWeight.semibold
  },
  primaryText: {
    color: colors.textWhite
  },
  secondaryText: {
    color: colors.primary
  },
  outlineText: {
    color: colors.textPrimary
  },
  dangerText: {
    color: colors.textWhite
  },
  successText: {
    color: colors.textWhite
  },
  smallText: {
    fontSize: theme.fontSize.sm
  },
  mediumText: {
    fontSize: theme.fontSize.md
  },
  largeText: {
    fontSize: theme.fontSize.lg
  },
  disabledText: {
    color: colors.textLight
  },
  icon: {
    marginRight: 8,
    fontSize: 16
  }
});
