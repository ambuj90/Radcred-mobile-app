import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, RefreshControl } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';
import { formatCurrency } from '../utils/formatCurrency';
import { userApi } from '../api/userApi';

const US_TIMEZONES = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'America/Anchorage', label: 'Alaska Time (AKT)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii Time (HT)' }
];

const PAY_FREQUENCIES = {
  weekly: 'Weekly',
  biweekly: 'Bi-weekly',
  semimonthly: 'Semi-monthly',
  monthly: 'Monthly',
  annually: 'Annually'
};

const EMPLOYMENT_TYPES = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  self_employed: 'Self-employed',
  contractor: 'Contractor',
  retired: 'Retired',
  unemployed: 'Unemployed',
  student: 'Student'
};

const formatPhoneNumber = (phone) => {
  if (!phone) return 'Not set';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  if (cleaned.length === 10) {
    return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

export const ProfileScreen = ({ navigation }) => {
  const { user, logout, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [settings, setSettings] = useState({
    notifications: true,
    timezone: 'America/New_York'
  });
  const [showTimezoneModal, setShowTimezoneModal] = useState(false);

  useEffect(() => {
    if (user?.settings) {
      setSettings({
        notifications: user.settings.notifications ?? true,
        timezone: user.settings.timezone || 'America/New_York'
      });
    }
  }, [user]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshUser?.();
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  }, [refreshUser]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]
    );
  };

  const handleToggleNotifications = async (value) => {
    setSettings(prev => ({ ...prev, notifications: value }));
    try {
      await userApi.updateSettings({ notifications: value });
    } catch (error) {
      setSettings(prev => ({ ...prev, notifications: !value }));
      Alert.alert('Error', 'Failed to update notification settings');
    }
  };

  const handleTimezoneChange = async (timezone) => {
    setSettings(prev => ({ ...prev, timezone }));
    setShowTimezoneModal(false);
    try {
      await userApi.updateSettings({ timezone });
    } catch (error) {
      Alert.alert('Error', 'Failed to update timezone');
    }
  };

  const handleExportData = () => {
    Alert.alert(
      'Export Your Data',
      'We will prepare your data export and send it to your email address. This may take a few minutes.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: async () => {
            try {
              await userApi.requestDataExport();
              Alert.alert('Success', 'Your data export has been requested. You will receive an email shortly.');
            } catch (error) {
              Alert.alert('Error', 'Failed to request data export. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action is permanent and cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Deletion',
              'Type DELETE to confirm account deletion.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Confirm',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await userApi.deleteAccount();
                      logout();
                    } catch (error) {
                      Alert.alert('Error', 'Failed to delete account. Please contact support.');
                    }
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  const selectedTimezone = US_TIMEZONES.find(tz => tz.value === settings.timezone);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Text>
        </View>
        <Text style={styles.memberSince}>
          Member since {user?.createdAt ? formatDate(user.createdAt) : 'N/A'}
        </Text>
      </View>

      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Personal Information</Text>
          <TouchableOpacity onPress={() => navigation.navigate('EditProfile', { section: 'personal' })}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Name</Text>
          <Text style={styles.infoValue}>{user?.firstName} {user?.lastName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email || 'Not set'}</Text>
        </View>
        <View style={[styles.infoRow, styles.infoRowLast]}>
          <Text style={styles.infoLabel}>Phone</Text>
          <Text style={styles.infoValue}>{formatPhoneNumber(user?.phone)}</Text>
        </View>
      </Card>

      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Address</Text>
          <TouchableOpacity onPress={() => navigation.navigate('EditProfile', { section: 'address' })}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        {user?.address?.street ? (
          <>
            <Text style={styles.addressLine}>{user.address.street}</Text>
            {user.address.unit && <Text style={styles.addressLine}>Unit {user.address.unit}</Text>}
            <Text style={styles.addressLine}>
              {user.address.city}, {user.address.state} {user.address.zipCode}
            </Text>
          </>
        ) : (
          <Text style={styles.notSet}>No address on file</Text>
        )}
      </Card>

      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Employment</Text>
          <TouchableOpacity onPress={() => navigation.navigate('EditProfile', { section: 'employment' })}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Status</Text>
          <Text style={styles.infoValue}>
            {EMPLOYMENT_TYPES[user?.employment?.type] || 'Not set'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Employer</Text>
          <Text style={styles.infoValue}>{user?.employment?.employerName || 'Not set'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Annual Income</Text>
          <Text style={styles.infoValue}>
            {user?.employment?.annualIncome ? formatCurrency(user.employment.annualIncome) : 'Not set'}
          </Text>
        </View>
        <View style={[styles.infoRow, styles.infoRowLast]}>
          <Text style={styles.infoLabel}>Pay Frequency</Text>
          <Text style={styles.infoValue}>
            {PAY_FREQUENCIES[user?.employment?.payFrequency] || 'Not set'}
          </Text>
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Settings</Text>
        
        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <Text style={styles.settingDescription}>Receive alerts and reminders</Text>
          </View>
          <Switch
            value={settings.notifications}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: colors.border, true: colors.primary + '60' }}
            thumbColor={settings.notifications ? colors.primary : colors.textLight}
          />
        </View>

        <TouchableOpacity 
          style={styles.settingRow}
          onPress={() => setShowTimezoneModal(true)}
        >
          <View>
            <Text style={styles.settingLabel}>Timezone</Text>
            <Text style={styles.settingDescription}>{selectedTimezone?.label || 'Select timezone'}</Text>
          </View>
          <Text style={styles.settingArrow}>▶</Text>
        </TouchableOpacity>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Account Actions</Text>

        <TouchableOpacity
          style={styles.actionRow}
          onPress={() => navigation.navigate('ChangePassword')}
        >
          <Text style={styles.actionIcon}>🔒</Text>
          <Text style={styles.actionLabel}>Change Password</Text>
          <Text style={styles.actionArrow}>▶</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionRow}
          onPress={handleExportData}
        >
          <Text style={styles.actionIcon}>📥</Text>
          <View style={styles.actionContent}>
            <Text style={styles.actionLabel}>Export My Data</Text>
            <Text style={styles.actionDescription}>CCPA Compliance</Text>
          </View>
          <Text style={styles.actionArrow}>▶</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionRow, styles.actionRowDanger]}
          onPress={handleDeleteAccount}
        >
          <Text style={styles.actionIcon}>🗑️</Text>
          <Text style={[styles.actionLabel, { color: colors.error }]}>Delete Account</Text>
          <Text style={styles.actionArrow}>▶</Text>
        </TouchableOpacity>
      </Card>

      <Button
        title="Logout"
        variant="outline"
        onPress={handleLogout}
        style={styles.logoutButton}
      />

      <Text style={styles.versionText}>Version 1.0.0</Text>

      {showTimezoneModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Timezone</Text>
              <TouchableOpacity onPress={() => setShowTimezoneModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            {US_TIMEZONES.map(tz => (
              <TouchableOpacity
                key={tz.value}
                style={[
                  styles.timezoneItem,
                  settings.timezone === tz.value && styles.timezoneItemActive
                ]}
                onPress={() => handleTimezoneChange(tz.value)}
              >
                <Text style={styles.timezoneLabel}>{tz.label}</Text>
                {settings.timezone === tz.value && (
                  <Text style={styles.timezoneCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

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
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm
  },
  avatarText: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textWhite
  },
  memberSince: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  card: {
    marginBottom: theme.spacing.md
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md
  },
  cardTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  editLink: {
    fontSize: theme.fontSize.sm,
    color: colors.primary,
    fontWeight: theme.fontWeight.medium
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  infoRowLast: {
    borderBottomWidth: 0
  },
  infoLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  infoValue: {
    fontSize: theme.fontSize.sm,
    color: colors.textPrimary,
    fontWeight: theme.fontWeight.medium,
    textAlign: 'right',
    flex: 1,
    marginLeft: theme.spacing.md
  },
  addressLine: {
    fontSize: theme.fontSize.sm,
    color: colors.textPrimary,
    marginBottom: 2
  },
  notSet: {
    fontSize: theme.fontSize.sm,
    color: colors.textLight,
    fontStyle: 'italic'
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  settingLabel: {
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  settingDescription: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2
  },
  settingArrow: {
    fontSize: 10,
    color: colors.textSecondary
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  actionRowDanger: {
    borderBottomWidth: 0
  },
  actionIcon: {
    fontSize: 20,
    marginRight: theme.spacing.md
  },
  actionContent: {
    flex: 1
  },
  actionLabel: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  actionDescription: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  actionArrow: {
    fontSize: 10,
    color: colors.textSecondary
  },
  logoutButton: {
    marginTop: theme.spacing.md,
    borderColor: colors.error
  },
  versionText: {
    textAlign: 'center',
    fontSize: theme.fontSize.xs,
    color: colors.textLight,
    marginTop: theme.spacing.lg
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: theme.borderRadius.lg,
    width: '100%',
    maxWidth: 400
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
  timezoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  timezoneItemActive: {
    backgroundColor: colors.primary + '10'
  },
  timezoneLabel: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.textPrimary
  },
  timezoneCheck: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold'
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
