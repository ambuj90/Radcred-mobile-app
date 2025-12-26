import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';

export const Checkbox = ({ label, checked, onToggle, error, style }) => {
  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity style={styles.row} onPress={onToggle} activeOpacity={0.7}>
        <View style={[styles.checkbox, checked && styles.checked, error && styles.error]}>
          {checked && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={styles.label}>{label}</Text>
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.sm
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
    backgroundColor: colors.surface
  },
  checked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  error: {
    borderColor: colors.error
  },
  checkmark: {
    color: colors.textWhite,
    fontSize: 14,
    fontWeight: 'bold'
  },
  label: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: colors.textPrimary
  },
  errorText: {
    fontSize: theme.fontSize.xs,
    color: colors.error,
    marginTop: 4,
    marginLeft: 30
  }
});
