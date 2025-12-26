# US Personal Finance App

## Overview
A comprehensive personal finance mobile application for US users, built with Express.js backend API and React Native Expo frontend. Features include user authentication, income/expense tracking, 50/30/20 budgeting, savings goals with US retirement accounts (401k, IRA, HSA, 529), debt management, credit health scoring, loan calculators, and AI-powered financial advice.

## Quick Start

### Running the App
1. Click the **Run** button or use the workflow to start the server
2. The backend server runs on port 5000 and serves the web app
3. For mobile development, run `npm run client` separately in shell

### Available Scripts
| Command | Description |
|---------|-------------|
| `npm run dev` | Start backend server (development) |
| `npm run server` | Start backend server (production) |
| `npm run server:dev` | Start backend with nodemon |
| `npm run client` | Start Expo development server |
| `npm run client:web` | Start Expo for web browser |
| `npm run install-all` | Install all dependencies (root + server + client) |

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
        ├── screens/          # All app screens
        ├── components/       # Reusable components
        ├── api/              # 10 API modules organized by feature
        ├── context/          # AuthContext for auth state
        ├── utils/            # formatCurrency, formatDate, storage
        └── styles/           # colors.js, theme.js
```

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
- `POST /api/loans/applications` - Submit loan application
- `GET /api/loans/applications` - Get user's loan applications
- `GET /api/loans/applications/:id` - Get specific loan application
- `PATCH /api/loans/applications/:id/withdraw` - Withdraw loan application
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
- **Additional Screens**: Credit Health, Loan Calculator, Loan Application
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
- Dec 26, 2025: Redesigned Loan Application form with beautiful single-field-per-row layout, numbered section headers, dark blue header with rounded corners
- Dec 26, 2025: Added "Apply" tab to bottom navigation bar with 📝 icon for easy loan application access
- Dec 26, 2025: Added RadCred logo to Dashboard header (https://radcred.com/media/2022/11/RadCred-Logo-Small-Size.png)
- Dec 26, 2025: Added Loan Application feature similar to radcred.com/apply-loan/ with form for loan type, amount, credit score, employment status, and TCPA consent
- Dec 26, 2025: Added Apply for Loan buttons to Dashboard Quick Actions and Loan Calculator screen
- Dec 26, 2025: Fixed React Native Web rendering by adding registerRootComponent(App) to mount app to DOM
- Dec 26, 2025: Configured Expo static web export for production deployment
- Dec 26, 2025: Created complete mobile client with all screens and components
- Dec 26, 2025: Added React Native navigation (Stack + Bottom Tabs)
- Dec 26, 2025: Created 10 API modules for frontend-backend integration (organized by feature)
- Dec 26, 2025: Implemented AuthContext for authentication state management
- Dec 26, 2025: Added US-specific input components (CurrencyInput, StateSelect, DatePicker)

## Important Notes
- The App.js uses `registerRootComponent(App)` from expo which is required for web static export to properly mount the React app to the DOM
- The workflow builds the web export using `npx expo export --platform web` then serves it with the Express backend
- The client/dist folder contains the built web assets that are served as static files
