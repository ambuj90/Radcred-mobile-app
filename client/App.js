import 'react-native-gesture-handler';
import React from 'react';
import { registerRootComponent } from 'expo';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, Platform, StyleSheet, Image } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LoadingSpinner } from './src/components/LoadingSpinner';
import { colors } from './src/styles/colors';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={errorStyles.container}>
          <Text style={errorStyles.title}>Something went wrong</Text>
          <Text style={errorStyles.message}>{this.state.error?.message || 'Unknown error'}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const errorStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F5F7FA'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 10
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center'
  }
});

import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { IncomeScreen } from './src/screens/IncomeScreen';
import { AddIncomeScreen } from './src/screens/AddIncomeModal';
import { ExpensesScreen } from './src/screens/ExpensesScreen';
import { AddExpenseScreen } from './src/screens/AddExpenseModal';
import { SavingsScreen } from './src/screens/SavingsScreen';
import { AddSavingsGoalScreen } from './src/screens/AddSavingsGoalModal';
import { CreditScreen } from './src/screens/CreditScreen';
import { AddDebtScreen } from './src/screens/AddDebtModal';
import { CreditHabitsScreen } from './src/screens/CreditHabitsScreen';
import { LoansScreen } from './src/screens/LoansScreen';
import { LoanApplicationScreen } from './src/screens/LoanApplicationScreen';
import { AIAdviceScreen } from './src/screens/AIAdviceModal';
import { EditProfileScreen } from './src/screens/EditProfileModal';
import { ChangePasswordScreen } from './src/screens/ChangePasswordModal';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TabIcon = ({ name, focused }) => {
  const icons = {
    Dashboard: '📊',
    Income: '💰',
    Expenses: '💳',
    Savings: '🎯',
    Apply: '📝',
    Profile: '👤'
  };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: focused ? 26 : 22 }}>{icons[name]}</Text>
    </View>
  );
};

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          paddingBottom: 20,
          paddingTop: 8,
          height: 70
        },
        tabBarLabelStyle: {
          fontSize: 10,
          marginTop: -4
        },
        headerStyle: {
          backgroundColor: colors.primary
        },
        headerTintColor: colors.textWhite,
        headerTitleStyle: {
          fontWeight: '600'
        }
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{
          headerTitle: () => (
            <Image 
              source={{ uri: 'https://radcred.com/media/2022/11/RadCred-Logo-Small-Size.png' }}
              style={{ width: 120, height: 36 }}
              resizeMode="contain"
            />
          )
        }}
      />
      <Tab.Screen name="Income" component={IncomeScreen} />
      <Tab.Screen name="Expenses" component={ExpensesScreen} />
      <Tab.Screen name="Savings" component={SavingsScreen} />
      <Tab.Screen name="Apply" component={LoanApplicationScreen} options={{ title: 'Apply for Loan' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const AuthStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

const AppStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary
        },
        headerTintColor: colors.textWhite,
        headerTitleStyle: {
          fontWeight: '600'
        }
      }}
    >
      <Stack.Screen 
        name="Main" 
        component={MainTabs} 
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Credit" component={CreditScreen} options={{ title: 'Credit Health' }} />
      <Stack.Screen name="Loans" component={LoansScreen} options={{ title: 'Loan Calculator' }} />
      <Stack.Screen name="LoanApplication" component={LoanApplicationScreen} options={{ title: 'Apply for Loan' }} />
      <Stack.Screen name="AddIncome" component={AddIncomeScreen} options={{ title: 'Add Income' }} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: 'Add Expense' }} />
      <Stack.Screen name="AddSavingsGoal" component={AddSavingsGoalScreen} options={{ title: 'Create Goal' }} />
      <Stack.Screen name="AddDebt" component={AddDebtScreen} options={{ title: 'Add Debt' }} />
      <Stack.Screen name="CreditHabits" component={CreditHabitsScreen} options={{ title: 'Credit Habits' }} />
      <Stack.Screen name="AIAdvice" component={AIAdviceScreen} options={{ title: 'AI Advice' }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} options={{ title: 'Change Password' }} />
    </Stack.Navigator>
  );
};

const RootNavigator = () => {
  const { isAuthenticated, loading } = useAuth();

  console.log('Auth state:', { isAuthenticated, loading });

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F7FA' }}>
        <Text style={{ fontSize: 24, color: '#1E3A5F', marginBottom: 10 }}>Loading...</Text>
        <Text style={{ fontSize: 14, color: '#666' }}>Please wait while we initialize</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

const AppContent = () => {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </AuthProvider>
  );
};

function App() {
  console.log('App rendering, Platform:', Platform.OS);
  
  return (
    <View style={{ flex: 1, backgroundColor: '#F5F7FA', minHeight: Platform.OS === 'web' ? '100vh' : undefined }}>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </View>
  );
}

registerRootComponent(App);

export default App;
