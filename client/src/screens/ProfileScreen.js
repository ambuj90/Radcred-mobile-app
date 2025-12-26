import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';

export const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();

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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Text>
        </View>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <Card title="Personal Information" style={styles.card}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Phone</Text>
          <Text style={styles.infoValue}>{user?.phone || 'Not set'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Date of Birth</Text>
          <Text style={styles.infoValue}>
            {user?.dateOfBirth ? formatDate(user.dateOfBirth) : 'Not set'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Member Since</Text>
          <Text style={styles.infoValue}>
            {user?.createdAt ? formatDate(user.createdAt) : 'N/A'}
          </Text>
        </View>
      </Card>

      {user?.address && (
        <Card title="Address" style={styles.card}>
          <Text style={styles.addressText}>
            {user.address.street}
            {user.address.unit && `, ${user.address.unit}`}
          </Text>
          <Text style={styles.addressText}>
            {user.address.city}, {user.address.state} {user.address.zipCode}
          </Text>
        </Card>
      )}

      <Card title="Quick Links" style={styles.card}>
        <Button
          title="Credit Health"
          variant="outline"
          icon="📊"
          onPress={() => navigation.navigate('Credit')}
          style={styles.linkButton}
        />
        <Button
          title="Loan Calculator"
          variant="outline"
          icon="🧮"
          onPress={() => navigation.navigate('Loans')}
          style={styles.linkButton}
        />
        <Button
          title="AI Advisor"
          variant="outline"
          icon="🤖"
          onPress={() => {}}
          style={styles.linkButton}
        />
      </Card>

      <Button
        title="Logout"
        variant="danger"
        onPress={handleLogout}
        style={styles.logoutButton}
      />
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
    marginBottom: theme.spacing.md
  },
  avatarText: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textWhite
  },
  name: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary
  },
  email: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginTop: 4
  },
  card: {
    marginBottom: theme.spacing.md
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  infoLabel: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary
  },
  infoValue: {
    fontSize: theme.fontSize.md,
    color: colors.textPrimary,
    fontWeight: theme.fontWeight.medium
  },
  addressText: {
    fontSize: theme.fontSize.md,
    color: colors.textPrimary,
    marginBottom: 4
  },
  linkButton: {
    marginBottom: theme.spacing.sm
  },
  logoutButton: {
    marginTop: theme.spacing.md
  }
});
