# US Personal Finance App

## Overview
A comprehensive personal finance mobile application for US users, built with Express.js backend API and React Native Expo frontend. Features include user authentication, income/expense tracking, 50/30/20 budgeting, savings goals with US retirement accounts (401k, IRA, HSA, 529), debt management, credit health scoring, loan calculators, and AI-powered financial advice.

## Project Structure
```
/
├── package.json              # Root package with scripts
├── replit.md                 # Project documentation
├── server/                   # Express.js backend API (port 5000)
│   ├── package.json
│   └── src/
│       ├── index.js          # Main entry point
│       ├── config/           # Database, constants
│       ├── models/           # MongoDB schemas
│       ├── routes/           # API routes
│       ├── middleware/       # Auth, validation, error handling
│       └── services/         # AI service (Anthropic Claude)
└── client/                   # React Native Expo app
    ├── package.json
    ├── app.json              # Expo configuration
    ├── babel.config.js
    ├── App.js                # Main entry with navigation
    └── src/
        ├── screens/          # 9 screens (Login, Register, Dashboard, etc.)
        ├── components/       # 9 reusable components (Button, Card, etc.)
        ├── api/              # 8 API modules (auth, income, expense, etc.)
        ├── context/          # AuthContext for auth state
        ├── utils/            # formatCurrency, formatDate, storage
        └── styles/           # colors.js, theme.js
```

## Running the App
- `npm run dev` - Runs the backend server
- `npm run server` - Runs only the server
- `npm run client` - Starts Expo development server (run separately)
- `npm run client:web` - Starts Expo for web

## Environment Variables
- `MONGODB_URI` - MongoDB connection string (secret)
- `ANTHROPIC_API_KEY` - Anthropic API key for AI features (secret)
- `JWT_SECRET` - JWT secret key (auto-generated if not set)
- `PORT` - Server port (default: 5000)

## API Endpoints
- `GET /` - API info and available endpoints
- `GET /api/health` - Health check
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users/profile` - Get user profile
- `POST /api/income` - Add income
- `POST /api/expenses` - Add expense
- `GET /api/cashflow/monthly` - Get monthly cash flow
- `GET /api/cashflow/budget-analysis` - 50/30/20 budget analysis
- `POST /api/savings/goals` - Create savings goal
- `POST /api/debts` - Add debt
- `GET /api/credit/risk-score` - Get credit health score
- `POST /api/loans/emi-calculator` - Loan EMI calculator
- `POST /api/ai/budget-advice` - AI budget advice

## Tech Stack
- **Backend**: Express.js, Mongoose, JWT authentication, bcrypt
- **Database**: MongoDB (with Neon-backed Postgres available)
- **Frontend**: React Native, Expo, React Navigation
- **AI**: Anthropic Claude for financial advice
- **Middleware**: Rate limiting, CORS, validation

## Mobile App Features
- **Auth Stack**: Login, Register screens
- **Main Tabs**: Dashboard, Income, Expenses, Savings, Profile
- **Additional Screens**: Credit Health, Loan Calculator
- **Components**: Header, BottomNav, Card, Button, Input, CurrencyInput, DatePicker, StateSelect, LoadingSpinner

## US-Specific Features
- Date format: MM/DD/YYYY
- Currency format: $X,XXX.XX
- Phone format: +1XXXXXXXXXX
- All 50 US states + DC
- ZIP code validation
- 18+ age requirement
- US retirement accounts: 401k, IRA, Roth IRA, HSA, 529

## Recent Changes
- Dec 26, 2025: Created complete mobile client with all screens and components
- Dec 26, 2025: Added React Native navigation (Stack + Bottom Tabs)
- Dec 26, 2025: Created 8 API modules for frontend-backend integration
- Dec 26, 2025: Implemented AuthContext for authentication state management
- Dec 26, 2025: Added US-specific input components (CurrencyInput, StateSelect, DatePicker)
