import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { colors } from '../styles/colors';
import { theme } from '../styles/theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { creditApi } from '../api/creditApi';

const QUESTIONS = [
  {
    id: 'paymentHistory',
    category: 'Payment History',
    question: 'How often do you pay your bills on time?',
    options: [
      { value: 'always', label: 'Always (100%)', score: 35 },
      { value: 'usually', label: 'Usually (90%+)', score: 28 },
      { value: 'sometimes', label: 'Sometimes (70-90%)', score: 18 },
      { value: 'rarely', label: 'Rarely (below 70%)', score: 8 }
    ]
  },
  {
    id: 'creditCardUsage',
    category: 'Credit Utilization',
    question: 'What percentage of your credit limit do you typically use?',
    options: [
      { value: 'low', label: 'Under 10%', score: 30 },
      { value: 'moderate', label: '10-30%', score: 25 },
      { value: 'high', label: '30-50%', score: 15 },
      { value: 'maxed', label: 'Over 50%', score: 5 }
    ]
  },
  {
    id: 'creditHistory',
    category: 'Credit History Length',
    question: 'How long have you had credit accounts?',
    options: [
      { value: 'long', label: '10+ years', score: 15 },
      { value: 'medium', label: '5-10 years', score: 12 },
      { value: 'short', label: '2-5 years', score: 8 },
      { value: 'new', label: 'Less than 2 years', score: 4 }
    ]
  },
  {
    id: 'creditMix',
    category: 'Credit Mix',
    question: 'What types of credit do you have?',
    options: [
      { value: 'diverse', label: 'Mix of cards, loans, mortgage', score: 10 },
      { value: 'moderate', label: 'Cards and one loan type', score: 7 },
      { value: 'limited', label: 'Only credit cards', score: 4 },
      { value: 'none', label: 'No credit or only one account', score: 2 }
    ]
  },
  {
    id: 'newCredit',
    category: 'New Credit',
    question: 'How many new credit accounts have you opened in the last year?',
    options: [
      { value: 'none', label: 'None', score: 10 },
      { value: 'one', label: '1 account', score: 8 },
      { value: 'few', label: '2-3 accounts', score: 5 },
      { value: 'many', label: '4+ accounts', score: 2 }
    ]
  }
];

export const CreditHabitsScreen = ({ navigation }) => {
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [existingHabits, setExistingHabits] = useState(null);

  useEffect(() => {
    loadExistingHabits();
  }, []);

  const loadExistingHabits = async () => {
    try {
      const data = await creditApi.getHabits();
      if (data?.habits) {
        setExistingHabits(data.habits);
        setAnswers(data.habits.answers || {});
      }
    } catch (error) {
      console.log('No existing habits found');
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const calculateScore = () => {
    let totalScore = 0;
    QUESTIONS.forEach(q => {
      const answer = answers[q.id];
      if (answer) {
        const option = q.options.find(o => o.value === answer);
        if (option) totalScore += option.score;
      }
    });
    return totalScore;
  };

  const getRiskBand = (score) => {
    if (score >= 80) return 'LOW';
    if (score >= 60) return 'MEDIUM';
    if (score >= 40) return 'ELEVATED';
    return 'HIGH';
  };

  const getFicoEstimate = (score) => {
    if (score >= 80) return '750-850';
    if (score >= 60) return '650-749';
    if (score >= 40) return '550-649';
    return '300-549';
  };

  const handleSubmit = async () => {
    const unanswered = QUESTIONS.filter(q => !answers[q.id]);
    if (unanswered.length > 0) {
      Alert.alert('Incomplete', 'Please answer all questions to get an accurate assessment.');
      return;
    }

    setSaving(true);
    try {
      const score = calculateScore();
      const riskBand = getRiskBand(score);
      const ficoEstimate = getFicoEstimate(score);

      await creditApi.saveHabits({
        answers,
        score,
        riskBand,
        ficoEstimate
      });

      Alert.alert(
        'Assessment Complete!',
        `Your credit health score: ${score}/100\nRisk Level: ${riskBand}\nEstimated FICO Range: ${ficoEstimate}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save assessment');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading..." />;
  }

  const currentScore = calculateScore();
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = QUESTIONS.length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Credit Habits Assessment</Text>
      <Text style={styles.subtitle}>
        Answer these questions to calculate your credit health score
      </Text>

      <Card style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Progress</Text>
          <Text style={styles.progressValue}>{answeredCount}/{totalQuestions}</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(answeredCount / totalQuestions) * 100}%` }]} />
        </View>
        {answeredCount === totalQuestions && (
          <View style={styles.scorePreview}>
            <Text style={styles.scorePreviewLabel}>Current Score</Text>
            <Text style={[styles.scorePreviewValue, { color: getRiskBand(currentScore) === 'LOW' ? colors.success : getRiskBand(currentScore) === 'HIGH' ? colors.error : colors.warning }]}>
              {currentScore}/100
            </Text>
          </View>
        )}
      </Card>

      {QUESTIONS.map((question, index) => (
        <Card key={question.id} style={styles.questionCard}>
          <View style={styles.questionHeader}>
            <Text style={styles.questionNumber}>Question {index + 1}</Text>
            <Text style={styles.questionCategory}>{question.category}</Text>
          </View>
          <Text style={styles.questionText}>{question.question}</Text>
          
          <View style={styles.options}>
            {question.options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.optionButton,
                  answers[question.id] === option.value && styles.optionButtonActive
                ]}
                onPress={() => selectAnswer(question.id, option.value)}
              >
                <View style={[
                  styles.optionRadio,
                  answers[question.id] === option.value && styles.optionRadioActive
                ]}>
                  {answers[question.id] === option.value && (
                    <View style={styles.optionRadioInner} />
                  )}
                </View>
                <Text style={[
                  styles.optionLabel,
                  answers[question.id] === option.value && styles.optionLabelActive
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>
      ))}

      <Button
        title="Calculate My Score"
        onPress={handleSubmit}
        loading={saving}
        disabled={answeredCount < totalQuestions}
        style={styles.submitButton}
      />

      <Button
        title="Cancel"
        variant="outline"
        onPress={() => navigation.goBack()}
        style={styles.cancelButton}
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
  progressCard: {
    marginBottom: theme.spacing.lg,
    backgroundColor: colors.primary + '10'
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm
  },
  progressLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  progressValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: colors.primary
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.divider,
    borderRadius: 4,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4
  },
  scorePreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider
  },
  scorePreviewLabel: {
    fontSize: theme.fontSize.md,
    color: colors.textSecondary
  },
  scorePreviewValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold
  },
  questionCard: {
    marginBottom: theme.spacing.md
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm
  },
  questionNumber: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: colors.primary
  },
  questionCategory: {
    fontSize: theme.fontSize.xs,
    color: colors.textSecondary
  },
  questionText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: theme.spacing.md
  },
  options: {
    gap: theme.spacing.sm
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  optionButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10'
  },
  optionRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: theme.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center'
  },
  optionRadioActive: {
    borderColor: colors.primary
  },
  optionRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary
  },
  optionLabel: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: colors.textSecondary
  },
  optionLabelActive: {
    color: colors.textPrimary,
    fontWeight: theme.fontWeight.medium
  },
  submitButton: {
    marginTop: theme.spacing.md
  },
  cancelButton: {
    marginTop: theme.spacing.sm
  },
  bottomPadding: {
    height: theme.spacing.xl
  }
});
