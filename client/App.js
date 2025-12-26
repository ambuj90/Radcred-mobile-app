import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LoadingSpinner } from './src/components/LoadingSpinner';
import { colors } from './src/styles/colors';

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
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Income" component={IncomeScreen} />
      <Tab.Screen name="Expenses" component={ExpensesScreen} />
      <Tab.Screen name="Savings" component={SavingsScreen} />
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

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading..." />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </AuthProvider>
  );
}
