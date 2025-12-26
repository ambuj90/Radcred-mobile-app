const Anthropic = require('@anthropic-ai/sdk');

class AIService {
  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    });
    this.model = 'claude-sonnet-4-20250514';
  }

  buildUserContext(user, incomes, expenses, debts, savingsGoals, creditHabits) {
    const monthlyIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    
    const expensesByCategory = {};
    let totalExpenses = 0;
    expenses.forEach(e => {
      const group = e.category.split('_')[0];
      expensesByCategory[group] = (expensesByCategory[group] || 0) + e.amount;
      totalExpenses += e.amount;
    });

    const totalDebt = debts.reduce((sum, d) => sum + d.currentBalance, 0);
    const monthlyDebtPayments = debts.reduce((sum, d) => sum + (d.monthlyPayment || d.minimumPayment || 0), 0);
    
    const creditCards = debts.filter(d => d.type === 'CREDIT_CARD' || d.type === 'HELOC');
    const totalCreditLimit = creditCards.reduce((sum, d) => sum + (d.creditLimit || 0), 0);
    const totalCreditUsed = creditCards.reduce((sum, d) => sum + d.currentBalance, 0);
    const creditUtilization = totalCreditLimit > 0 ? ((totalCreditUsed / totalCreditLimit) * 100).toFixed(1) : 'N/A';

    const dti = monthlyIncome > 0 ? ((monthlyDebtPayments / monthlyIncome) * 100).toFixed(1) : 'N/A';

    const totalSaved = savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0);
    const totalSavingsTarget = savingsGoals.reduce((sum, g) => sum + g.targetAmount, 0);

    let riskEstimate = 'MEDIUM';
    if (creditHabits?.paysBillsOnTime === 'ALWAYS' && parseFloat(creditUtilization) < 30) {
      riskEstimate = 'LOW';
    } else if (creditHabits?.paysBillsOnTime === 'RARELY' || parseFloat(creditUtilization) > 75) {
      riskEstimate = 'HIGH';
    }

    return `
USER FINANCIAL PROFILE:
- Monthly Income: $${monthlyIncome.toLocaleString()}
- Monthly Expenses: $${totalExpenses.toLocaleString()}
- Net Cashflow: $${(monthlyIncome - totalExpenses).toLocaleString()}
- Savings Rate: ${monthlyIncome > 0 ? ((monthlyIncome - totalExpenses) / monthlyIncome * 100).toFixed(1) : 0}%

EXPENSES BY CATEGORY:
${Object.entries(expensesByCategory).map(([cat, amt]) => `- ${cat}: $${amt.toLocaleString()}`).join('\n')}

DEBT SITUATION:
- Total Debt: $${totalDebt.toLocaleString()}
- Monthly Debt Payments: $${monthlyDebtPayments.toLocaleString()}
- Debt-to-Income Ratio: ${dti}%
- Number of Debts: ${debts.length}
${debts.map(d => `  - ${d.lenderName} (${d.type}): $${d.currentBalance.toLocaleString()} at ${d.interestRate || 0}% APR`).join('\n')}

CREDIT STATUS:
- Credit Utilization: ${creditUtilization}%
- Total Credit Limit: $${totalCreditLimit.toLocaleString()}
- Payment History: ${creditHabits?.paysBillsOnTime || 'Unknown'}
- Risk Level: ${riskEstimate}

SAVINGS GOALS:
- Total Saved: $${totalSaved.toLocaleString()}
- Total Target: $${totalSavingsTarget.toLocaleString()}
- Progress: ${totalSavingsTarget > 0 ? ((totalSaved / totalSavingsTarget) * 100).toFixed(1) : 0}%
${savingsGoals.map(g => `  - ${g.name} (${g.category}): $${g.currentAmount.toLocaleString()} / $${g.targetAmount.toLocaleString()}`).join('\n')}
`.trim();
  }

  getSystemPrompt() {
    return `You are a personal finance advisor for US residents. All amounts are in USD.
Reference US-specific accounts (401k, IRA, Roth IRA, HSA, 529 plans).
Use FICO score ranges (300-850) when discussing credit.
Never recommend specific lenders, products, or financial institutions by name.
Be empathetic, clear, and actionable in your advice.
Focus on practical steps the user can take immediately.
Include appropriate disclaimers about seeking professional advice for major decisions.
Always respond in valid JSON format as specified in the user prompt.`;
  }

  parseResponse(text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return {
        summary: text,
        recommendations: [],
        warnings: [],
        disclaimer: 'This is general guidance only. Consult a financial professional for personalized advice.'
      };
    } catch (e) {
      return {
        summary: text,
        recommendations: [],
        warnings: [],
        disclaimer: 'This is general guidance only. Consult a financial professional for personalized advice.'
      };
    }
  }

  async callClaude(userContext, specificPrompt) {
    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 2000,
        system: this.getSystemPrompt(),
        messages: [{
          role: 'user',
          content: `${userContext}

${specificPrompt}

Respond in this exact JSON format:
{
  "summary": "Brief overview of the situation and key insight",
  "recommendations": [
    {
      "title": "Action title",
      "action": "Specific step to take",
      "reason": "Why this matters",
      "impact": "Expected outcome",
      "priority": "HIGH|MEDIUM|LOW",
      "timeframe": "Immediate|This month|This quarter|This year"
    }
  ],
  "warnings": ["Any important warnings or cautions"],
  "disclaimer": "Professional advice disclaimer"
}`
        }]
      });

      return this.parseResponse(response.content[0].text);
    } catch (error) {
      console.error('AI Service Error:', error.message);
      return {
        summary: 'Unable to generate AI advice at this time. Please try again later.',
        recommendations: [],
        warnings: ['AI service temporarily unavailable'],
        disclaimer: 'This is general guidance only. Consult a financial professional for personalized advice.',
        error: error.message
      };
    }
  }

  async getBudgetAdvice(userContext) {
    const prompt = `Based on this user's financial profile, provide specific budget improvement advice.
Focus on:
- Areas where spending seems high relative to income
- The 50/30/20 rule (50% needs, 30% wants, 20% savings)
- Specific categories to reduce
- Ways to increase savings rate
Provide 3-5 actionable recommendations.`;

    return this.callClaude(userContext, prompt);
  }

  async getSavingsAdvice(userContext) {
    const prompt = `Based on this user's financial profile, provide US-specific savings advice.
Focus on:
- Emergency fund (3-6 months expenses)
- 401(k) contributions (especially employer match)
- HSA contributions if eligible (triple tax advantage)
- IRA/Roth IRA contributions ($7,000 limit for 2024)
- 529 plans for education savings if applicable
- Priority order for savings goals
Provide 3-5 actionable recommendations.`;

    return this.callClaude(userContext, prompt);
  }

  async getDebtAdvice(userContext) {
    const prompt = `Based on this user's debt situation, provide debt payoff advice.
Focus on:
- Avalanche method (highest interest first) vs Snowball method (lowest balance first)
- Which method is best for this user's situation
- Specific debts to prioritize
- Balance transfer or refinancing opportunities (without naming specific lenders)
- Avoiding new debt accumulation
Provide 3-5 actionable recommendations.`;

    return this.callClaude(userContext, prompt);
  }

  async getCreditAdvice(userContext) {
    const prompt = `Based on this user's credit profile, provide credit score improvement advice.
Focus on:
- Credit utilization optimization (target under 30%, ideal under 10%)
- Payment history importance (35% of FICO score)
- Credit age strategies
- Hard inquiry management
- Credit mix considerations
- Disputing errors on credit reports
Provide 3-5 actionable recommendations.`;

    return this.callClaude(userContext, prompt);
  }

  async getLoanGuidance(userContext, loanPurpose, desiredAmount) {
    const prompt = `The user is considering a ${loanPurpose} loan for $${desiredAmount.toLocaleString()}.

Based on their financial profile, provide loan guidance:
- Can they afford this loan? Analyze their DTI impact.
- What loan types might be appropriate (without naming specific lenders)?
- What interest rate range might they qualify for based on their credit?
- What are the risks?
- Alternative approaches to consider
- Questions to ask lenders

Be honest if this loan seems unwise given their situation.
Provide 3-5 actionable recommendations.`;

    return this.callClaude(userContext, prompt);
  }

  async getGeneralAdvice(userContext) {
    const prompt = `Based on this user's complete financial profile, provide an overall financial health assessment.
Focus on:
- Overall financial health score (describe as Excellent/Good/Fair/Needs Work)
- Top 3-5 priorities they should focus on NOW
- Quick wins they can achieve this month
- Longer-term goals to work toward
- Warning signs or red flags in their finances
- Positive aspects to maintain

Be encouraging but honest about areas needing improvement.
Provide 3-5 actionable recommendations in priority order.`;

    return this.callClaude(userContext, prompt);
  }
}

module.exports = new AIService();
