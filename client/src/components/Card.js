import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';

export const Card = ({ children, style, onPress, title, subtitle }) => {
  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper style={[styles.card, style]} onPress={onPress} activeOpacity={0.7}>
      {(title || subtitle) && (
        <View style={styles.header}>
          {title && <Text style={styles.title}>{title}</Text>}
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      )}
      {children}
    </Wrapper>
  );
};

export const StatCard = ({ label, value, trend, trendUp, color, icon }) => (
  <View style={[styles.statCard, color && { borderLeftColor: color }]}>
    <View style={styles.statHeader}>
      {icon && <Text style={styles.statIcon}>{icon}</Text>}
      <Text style={styles.statLabel}>{label}</Text>
    </View>
    <Text style={[styles.statValue, color && { color }]}>{value}</Text>
    {trend && (
      <Text style={[styles.trend, trendUp ? styles.trendUp : styles.trendDown]}>
        {trendUp ? '↑' : '↓'} {trend}
      </Text>
    )}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadow.sm
  },
  header: {
    marginBottom: theme.spacing.sm
  },
  title: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  subtitle: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2
  },
  statCard: {
    backgroundColor: colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    ...theme.shadow.sm
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4
  },
  statIcon: {
    fontSize: 16,
    marginRight: 6
  },
  statLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  statValue: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary
  },
  trend: {
    fontSize: theme.fontSize.sm,
    marginTop: 4
  },
  trendUp: {
    color: colors.success
  },
  trendDown: {
    color: colors.error
  }
});
