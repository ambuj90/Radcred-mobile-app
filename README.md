<div align="center">

# Personal Finance Mobile App (US)

**A full-stack personal-finance app for US users**: income, expenses, budgets, savings goals, debt and credit health, loan calculators and **AI financial guidance powered by Anthropic Claude**.

![React Native](https://img.shields.io/badge/React_Native-20232A?logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Claude AI](https://img.shields.io/badge/AI-Anthropic_Claude-D97757?logo=anthropic&logoColor=white)

</div>

## Features

- **User Authentication** - Register/login with US-specific validations (phone +1XXXXXXXXXX, 18+ age, states, ZIP codes)
- **Income Tracking** - 23+ income sources with recurring income support
- **Expense Tracking** - 60+ expense categories with budget management
- **Cash Flow Analysis** - 50/30/20 budgeting with visual breakdowns
- **Savings Goals** - Track goals including US retirement accounts (401k, IRA, Roth IRA, HSA, 529)
- **Debt Management** - Credit utilization tracking and payoff planning
- **Credit Health Scoring** - 0-100 risk assessment with FICO estimates
- **Loan Calculators** - Affordability and eligibility analysis
- **AI Financial Advice** - Powered by Anthropic Claude

## Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Express.js, Node.js |
| Database | MongoDB |
| Frontend | React Native, Expo |
| AI | Anthropic Claude |
| Auth | JWT, bcrypt |

## Architecture

```mermaid
flowchart LR
  M[Expo / React Native app] -->|REST + JWT| S[Express API]
  S --> DB[(MongoDB)]
  S -->|budget, savings & loan prompts| C[Anthropic Claude API]
```

```
client/src/screens/   Dashboard, Income, Expenses, Savings, Credit, CreditHabits, Loans, LoanApplication, Profile, AIAdviceModal…
server/src/models/    User, Income, Expense, SavingsGoal, SavingsContribution, Debt, CreditHabit, LoanApplication, AILog
server/src/routes/    auth, income, expenses, cashflow, savings, debts, credit, loans, ai, ref
server/src/services/  aiService (Claude)
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB database
- Anthropic API key (for AI features)

### Installation

```bash
# Installs the root, server and client (via postinstall)
npm install
```

### Environment Variables

Set these in a `.env` file (or your host's secrets):

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `ANTHROPIC_API_KEY` | Anthropic API key for AI features |
| `JWT_SECRET` | Secret for JWT tokens (auto-generated if not set) |
| `PORT` | Server port (default: 5000) |

### Running the App

```bash
# Start the server (development)
npm run dev

# Start the server (production)
npm run server

# Start Expo client (in separate terminal)
npm run client

# Start Expo for web
npm run client:web
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Income
- `GET /api/income` - Get all income entries
- `POST /api/income` - Add income
- `PUT /api/income/:id` - Update income
- `DELETE /api/income/:id` - Delete income

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Add expense
- `GET /api/expenses/by-category` - Expenses by category

### Cash Flow
- `GET /api/cashflow/monthly` - Monthly cash flow
- `GET /api/cashflow/budget-analysis` - 50/30/20 analysis

### Savings
- `GET /api/savings/goals` - Get savings goals
- `POST /api/savings/goals` - Create goal
- `POST /api/savings/contribute` - Add contribution

### Credit & Debt
- `GET /api/debts` - Get all debts
- `POST /api/debts` - Add debt
- `GET /api/credit/risk-score` - Get credit health score

### Loans
- `POST /api/loans/emi-calculator` - Calculate EMI
- `POST /api/loans/affordability` - Check affordability
- `POST /api/loans/eligibility` - Check eligibility

### AI Advice
- `POST /api/ai/budget-advice` - Get budget advice
- `POST /api/ai/savings-advice` - Get savings advice
- `POST /api/ai/loan-guidance` - Get loan guidance

## US-Specific Features

- Date format: MM/DD/YYYY
- Currency format: $X,XXX.XX
- Phone format: +1 (XXX) XXX-XXXX
- All 50 US states + DC
- ZIP code validation (12345 or 12345-6789)
- 18+ age requirement
- US retirement accounts: 401k, IRA, Roth IRA, HSA, 529
- CCPA compliance with data export

## License

All rights reserved. The source is public for review and learning; please ask before reusing it.

---

Built by [Ambuj Sharma](https://ambujsharma.com) · [LinkedIn](https://www.linkedin.com/in/ambuj-sharma-213a7663/)
