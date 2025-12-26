import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, getRelativeTime } from '../utils/formatDate';

const groupByDate = (items, dateField = 'date') => {
  const groups = {};
  
  items.forEach(item => {
    const date = new Date(item[dateField]);
    const dateKey = date.toISOString().split('T')[0];
    
    if (!groups[dateKey]) {
      groups[dateKey] = {
        date: date,
        dateKey,
        items: []
      };
    }
    groups[dateKey].items.push(item);
  });

  return Object.values(groups).sort((a, b) => new Date(b.date) - new Date(a.date));
};

const TransactionItem = ({ item, type, onPress, onEdit, onDelete }) => {
  const isIncome = type === 'income';
  
  const getIcon = () => {
    if (isIncome) {
      const icons = {
        SALARY: '💼', WAGES: '💵', BONUS: '🎁', COMMISSION: '📈',
        FREELANCE: '💻', BUSINESS: '🏢', RENTAL: '🏠', DIVIDENDS: '📊',
        INTEREST: '🏦', CAPITAL_GAINS: '📈', PENSION: '👴', SOCIAL_SECURITY: '🏛️',
        UNEMPLOYMENT: '📋', DISABILITY: '♿', CHILD_SUPPORT: '👶', ALIMONY: '💍',
        GIFTS: '🎀', INHERITANCE: '📜', TAX_REFUND: '💰', CASHBACK: '💳',
        SIDE_HUSTLE: '🔧', ROYALTIES: '👑', OTHER: '💵'
      };
      return icons[item.source] || '💵';
    } else {
      const category = item.category?.split('_')[0];
      const icons = {
        HOUSING: '🏠', UTILITIES: '💡', TRANSPORT: '🚗', FOOD: '🍔',
        HEALTHCARE: '🏥', INSURANCE: '🛡️', FINANCIAL: '💳', SHOPPING: '🛍️',
        ENTERTAINMENT: '🎬', SUBSCRIPTIONS: '📱', PERSONAL: '✨', PETS: '🐕',
        GIVING: '❤️', OTHER: '📦'
      };
      return icons[category] || '📦';
    }
  };

  return (
    <TouchableOpacity 
      style={styles.transactionItem} 
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{getIcon()}</Text>
      </View>
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionTitle} numberOfLines={1}>
          {item.description || (isIncome ? item.source : item.category)?.replace(/_/g, ' ')}
        </Text>
        <Text style={styles.transactionSubtitle}>
          {(isIncome ? item.source : item.category)?.replace(/_/g, ' ')}
          {item.isRecurring && ' • Recurring'}
        </Text>
      </View>
      <View style={styles.amountContainer}>
        <Text style={[styles.amount, isIncome ? styles.incomeAmount : styles.expenseAmount]}>
          {isIncome ? '+' : '-'}{formatCurrency(item.amount)}
        </Text>
        <Text style={styles.transactionTime}>{getRelativeTime(item.date)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const DateHeader = ({ date }) => {
  const today = new Date();
  const itemDate = new Date(date);
  const isToday = itemDate.toDateString() === today.toDateString();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = itemDate.toDateString() === yesterday.toDateString();

  let displayText;
  if (isToday) {
    displayText = 'Today';
  } else if (isYesterday) {
    displayText = 'Yesterday';
  } else {
    displayText = formatDate(date);
  }

  return (
    <View style={styles.dateHeader}>
      <Text style={styles.dateHeaderText}>{displayText}</Text>
    </View>
  );
};

export const TransactionList = ({
  data = [],
  type = 'income',
  loading = false,
  refreshing = false,
  onRefresh,
  onEndReached,
  onItemPress,
  onEditItem,
  onDeleteItem,
  hasMore = false,
  ListHeaderComponent,
  ListEmptyComponent
}) => {
  const groupedData = groupByDate(data);

  const renderItem = useCallback(({ item: group }) => (
    <View>
      <DateHeader date={group.date} />
      {group.items.map((item) => (
        <TransactionItem
          key={item._id}
          item={item}
          type={type}
          onPress={onItemPress}
          onEdit={onEditItem}
          onDelete={onDeleteItem}
        />
      ))}
    </View>
  ), [type, onItemPress, onEditItem, onDeleteItem]);

  const renderFooter = () => {
    if (!hasMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={styles.footerText}>Loading more...</Text>
      </View>
    );
  };

  const defaultEmptyComponent = (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>{type === 'income' ? '💰' : '💳'}</Text>
      <Text style={styles.emptyTitle}>
        No {type === 'income' ? 'income' : 'expenses'} yet
      </Text>
      <Text style={styles.emptySubtitle}>
        Add your first {type === 'income' ? 'income' : 'expense'} to get started
      </Text>
    </View>
  );

  if (loading && data.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading transactions...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={groupedData}
      keyExtractor={(item) => item.dateKey}
      renderItem={renderItem}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        ) : undefined
      }
      onEndReached={onEndReached}
      onEndReachedThreshold={0.3}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent || defaultEmptyComponent}
      ListFooterComponent={renderFooter}
      contentContainerStyle={data.length === 0 ? styles.emptyList : styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 100
  },
  emptyList: {
    flexGrow: 1
  },
  dateHeader: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: colors.background
  },
  dateHeaderText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textSecondary
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm
  },
  icon: {
    fontSize: 20
  },
  transactionDetails: {
    flex: 1
  },
  transactionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary
  },
  transactionSubtitle: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
    textTransform: 'capitalize'
  },
  amountContainer: {
    alignItems: 'flex-end'
  },
  amount: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold
  },
  incomeAmount: {
    color: colors.income
  },
  expenseAmount: {
    color: colors.expense
  },
  transactionTime: {
    fontSize: theme.fontSize.xs,
    color: colors.textLight,
    marginTop: 2
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md
  },
  footerText: {
    marginLeft: theme.spacing.sm,
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxl
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: colors.textSecondary
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxl
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.md
  },
  emptyTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: 'center'
  }
});
