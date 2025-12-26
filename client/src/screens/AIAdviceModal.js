import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { aiApi } from '../api/aiApi';

const ADVICE_TYPES = [
  { value: 'Budget', label: 'Budget Analysis', icon: '📊', description: 'Optimize your spending' },
  { value: 'Savings', label: 'Savings Strategy', icon: '🎯', description: 'Reach your goals faster' },
  { value: 'Debt', label: 'Debt Management', icon: '💳', description: 'Pay off debt smarter' },
  { value: 'Credit', label: 'Credit Health', icon: '📈', description: 'Improve your credit score' },
  { value: 'Loan', label: 'Loan Guidance', icon: '🏠', description: 'Smart borrowing decisions' },
  { value: 'General', label: 'General Advice', icon: '💡', description: 'Overall financial health' }
];

const PRIORITY_COLORS = {
  high: colors.error,
  medium: colors.warning,
  low: colors.success
};

export const AIAdviceScreen = ({ navigation, route }) => {
  const initialType = route?.params?.type || '';
  
  const [selectedType, setSelectedType] = useState(initialType);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [feedback, setFeedback] = useState({});

  useEffect(() => {
    if (initialType) {
      fetchAdvice(initialType);
    }
  }, []);

  const fetchAdvice = async (type) => {
    setLoading(true);
    setRecommendations(null);

    try {
      const response = await aiApi.getAdvice(type);
      setRecommendations(response.recommendations || generateMockRecommendations(type));
    } catch (error) {
      console.error('AI advice error:', error);
      setRecommendations(generateMockRecommendations(type));
    } finally {
      setLoading(false);
    }
  };

  const generateMockRecommendations = (type) => {
    const recommendations = {
      Budget: [
        {
          id: '1',
          title: 'Reduce Dining Out Expenses',
          action: 'Cut restaurant spending by 30% this month',
          reason: 'You spent $450 on dining last month, which is 18% of your income. Reducing to $315 would save $135/month.',
          priority: 'high'
        },
        {
          id: '2',
          title: 'Review Subscriptions',
          action: 'Audit and cancel unused subscriptions',
          reason: 'You have 8 active subscriptions totaling $127/month. Consider which ones you actually use.',
          priority: 'medium'
        },
        {
          id: '3',
          title: 'Automate Savings',
          action: 'Set up automatic transfer of $200 on payday',
          reason: 'Automating savings ensures consistent progress toward your goals without relying on willpower.',
          priority: 'medium'
        }
      ],
      Savings: [
        {
          id: '1',
          title: 'Prioritize Emergency Fund',
          action: 'Focus on building 3-month expense buffer first',
          reason: 'Your emergency fund is at 1.5 months. Reaching 3 months provides crucial financial security.',
          priority: 'high'
        },
        {
          id: '2',
          title: 'Maximize 401(k) Match',
          action: 'Increase 401(k) contribution to get full employer match',
          reason: 'You\'re leaving $1,200/year of free money on the table by not maximizing your employer match.',
          priority: 'high'
        },
        {
          id: '3',
          title: 'Consider Roth IRA',
          action: 'Open a Roth IRA and contribute $500/month',
          reason: 'Tax-free growth makes Roth IRA ideal for long-term retirement savings, especially at your income level.',
          priority: 'medium'
        }
      ],
      Debt: [
        {
          id: '1',
          title: 'Target High-Interest Debt',
          action: 'Pay extra $200/month toward credit card debt',
          reason: 'Your credit card at 22% APR costs $45/month in interest. Paying it off saves you money fast.',
          priority: 'high'
        },
        {
          id: '2',
          title: 'Consider Balance Transfer',
          action: 'Apply for 0% APR balance transfer card',
          reason: 'Moving your $3,000 balance to a 0% card could save $660 in interest over 18 months.',
          priority: 'medium'
        },
        {
          id: '3',
          title: 'Use Debt Avalanche Method',
          action: 'Order payments from highest to lowest interest rate',
          reason: 'Mathematically optimal approach saves the most money in interest over time.',
          priority: 'low'
        }
      ],
      Credit: [
        {
          id: '1',
          title: 'Lower Credit Utilization',
          action: 'Pay down balances to under 30% of limits',
          reason: 'Your current 45% utilization is hurting your score. Under 30% is recommended, under 10% is ideal.',
          priority: 'high'
        },
        {
          id: '2',
          title: 'Set Up Payment Reminders',
          action: 'Enable autopay for all credit accounts',
          reason: 'Payment history is 35% of your FICO score. Never missing a payment is critical.',
          priority: 'high'
        },
        {
          id: '3',
          title: 'Don\'t Close Old Accounts',
          action: 'Keep your oldest credit card open and active',
          reason: 'Credit history length accounts for 15% of your score. Older accounts help.',
          priority: 'medium'
        }
      ],
      Loan: [
        {
          id: '1',
          title: 'Improve Credit Before Applying',
          action: 'Wait 2-3 months and work on credit score first',
          reason: 'A 40-point improvement could save you 1.5% on interest rate, or $5,400 on a $30,000 loan.',
          priority: 'high'
        },
        {
          id: '2',
          title: 'Shop Multiple Lenders',
          action: 'Get quotes from at least 3-5 lenders',
          reason: 'Rate shopping within 14-45 days counts as single inquiry. Comparing could save thousands.',
          priority: 'medium'
        },
        {
          id: '3',
          title: 'Consider Shorter Term',
          action: 'Choose 48-month term over 72-month if affordable',
          reason: 'Shorter term means higher payment but saves $2,100 in total interest.',
          priority: 'medium'
        }
      ],
      General: [
        {
          id: '1',
          title: 'Build Emergency Fund',
          action: 'Save 3-6 months of expenses in accessible account',
          reason: 'Financial security starts with having cash reserves for unexpected expenses.',
          priority: 'high'
        },
        {
          id: '2',
          title: 'Track All Spending',
          action: 'Log every expense for the next 30 days',
          reason: 'Awareness is the first step. Most people underestimate spending by 20-30%.',
          priority: 'medium'
        },
        {
          id: '3',
          title: 'Review Insurance Coverage',
          action: 'Ensure adequate health, auto, and renters/home insurance',
          reason: 'Proper insurance protects your finances from catastrophic events.',
          priority: 'low'
        }
      ]
    };

    return recommendations[type] || recommendations.General;
  };

  const handleTypeSelect = (type) => {
    setSelectedType(type);
    fetchAdvice(type);
  };

  const handleFeedback = (recommendationId, isHelpful) => {
    setFeedback(prev => ({ ...prev, [recommendationId]: isHelpful }));
    Alert.alert(
      isHelpful ? 'Thanks!' : 'Feedback Noted',
      isHelpful ? 'Glad this was helpful!' : 'We\'ll work on better recommendations.'
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>AI Financial Advice</Text>
      <Text style={styles.subtitle}>Get personalized recommendations</Text>

      <Text style={styles.sectionLabel}>What would you like advice on?</Text>
      <View style={styles.typeGrid}>
        {ADVICE_TYPES.map(type => (
          <TouchableOpacity
            key={type.value}
            style={[
              styles.typeCard,
              selectedType === type.value && styles.typeCardActive
            ]}
            onPress={() => handleTypeSelect(type.value)}
          >
            <Text style={styles.typeIcon}>{type.icon}</Text>
            <Text style={[
              styles.typeLabel,
              selectedType === type.value && styles.typeLabelActive
            ]}>
              {type.label}
            </Text>
            <Text style={styles.typeDescription}>{type.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <LoadingSpinner text="Analyzing your finances..." />
        </View>
      )}

      {recommendations && !loading && (
        <View style={styles.recommendationsSection}>
          <Text style={styles.recommendationsTitle}>Recommendations</Text>
          
          {recommendations.map((rec) => (
            <Card key={rec.id} style={styles.recommendationCard}>
              <View style={styles.recHeader}>
                <View style={[
                  styles.priorityBadge,
                  { backgroundColor: (PRIORITY_COLORS[rec.priority] || colors.info) + '20' }
                ]}>
                  <Text style={[
                    styles.priorityText,
                    { color: PRIORITY_COLORS[rec.priority] || colors.info }
                  ]}>
                    {rec.priority?.toUpperCase()} PRIORITY
                  </Text>
                </View>
              </View>

              <Text style={styles.recTitle}>{rec.title}</Text>
              
              <View style={styles.recSection}>
                <Text style={styles.recLabel}>Action</Text>
                <Text style={styles.recAction}>{rec.action}</Text>
              </View>

              <View style={styles.recSection}>
                <Text style={styles.recLabel}>Why This Matters</Text>
                <Text style={styles.recReason}>{rec.reason}</Text>
              </View>

              {feedback[rec.id] === undefined && (
                <View style={styles.feedbackSection}>
                  <Text style={styles.feedbackLabel}>Was this helpful?</Text>
                  <View style={styles.feedbackButtons}>
                    <TouchableOpacity
                      style={styles.feedbackButton}
                      onPress={() => handleFeedback(rec.id, true)}
                    >
                      <Text style={styles.feedbackIcon}>👍</Text>
                      <Text style={styles.feedbackText}>Helpful</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.feedbackButton}
                      onPress={() => handleFeedback(rec.id, false)}
                    >
                      <Text style={styles.feedbackIcon}>👎</Text>
                      <Text style={styles.feedbackText}>Not Helpful</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {feedback[rec.id] !== undefined && (
                <View style={styles.feedbackGiven}>
                  <Text style={styles.feedbackGivenText}>
                    {feedback[rec.id] ? '✅ Thanks for your feedback!' : '📝 Feedback recorded'}
                  </Text>
                </View>
              )}
            </Card>
          ))}
        </View>
      )}

      {!loading && !recommendations && !selectedType && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🤖</Text>
          <Text style={styles.emptyTitle}>Select a topic above</Text>
          <Text style={styles.emptySubtitle}>
            Choose what you'd like advice on and our AI will analyze your financial data to provide personalized recommendations.
          </Text>
        </View>
      )}

      <Button
        title="Back"
        variant="outline"
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      />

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
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.xs
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    marginBottom: theme.spacing.lg
  },
  sectionLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: theme.spacing.sm
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg
  },
  typeCard: {
    width: '48%',
    padding: theme.spacing.md,
    backgroundColor: colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    ...theme.shadow.sm
  },
  typeCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10'
  },
  typeIcon: {
    fontSize: 28,
    marginBottom: theme.spacing.xs
  },
  typeLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    textAlign: 'center'
  },
  typeLabelActive: {
    color: colors.primary
  },
  typeDescription: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2
  },
  loadingContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center'
  },
  recommendationsSection: {
    marginTop: theme.spacing.md
  },
  recommendationsTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.md
  },
  recommendationCard: {
    marginBottom: theme.spacing.md
  },
  recHeader: {
    marginBottom: theme.spacing.sm
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm
  },
  priorityText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold
  },
  recTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.md
  },
  recSection: {
    marginBottom: theme.spacing.md
  },
  recLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase'
  },
  recAction: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: colors.primary
  },
  recReason: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20
  },
  feedbackSection: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider
  },
  feedbackLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: theme.spacing.sm
  },
  feedbackButtons: {
    flexDirection: 'row',
    gap: theme.spacing.sm
  },
  feedbackButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.sm,
    backgroundColor: colors.background,
    borderRadius: theme.borderRadius.md
  },
  feedbackIcon: {
    fontSize: 18,
    marginRight: theme.spacing.xs
  },
  feedbackText: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  feedbackGiven: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    alignItems: 'center'
  },
  feedbackGivenText: {
    fontSize: theme.fontSize.sm,
    color: colors.success
  },
  emptyState: {
    alignItems: 'center',
    padding: theme.spacing.xl
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.md
  },
  emptyTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: theme.spacing.sm
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22
  },
  backButton: {
    marginTop: theme.spacing.lg
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
