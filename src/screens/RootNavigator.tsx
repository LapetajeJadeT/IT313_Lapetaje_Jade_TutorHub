import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/components/AuthContext';
import { SplashScreen } from '@/screens/SplashScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { RegisterScreen } from '@/screens/RegisterScreen';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import {
  AppTabsParamList,
  AuthStackParamList,
  RootStackParamList,
} from '@/types/navigation';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<AppTabsParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#1E1B4B' },
        headerTintColor: '#FFFFFF',
        tabBarActiveTintColor: '#1E1B4B',
        tabBarInactiveTintColor: '#64748B',
        tabBarIcon: ({ color, size }) => {
          const iconName =
            route.name === 'Sessions'
              ? 'people'
              : route.name === 'MyBookings'
              ? 'checkmark-circle'
              : 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Sessions" component={SessionsScreen} />
      {/* Add MyBookings and Profile screens once created */}
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  if (!session) {
    return <AuthNavigator />;
  }

  return (
    <RootStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1E1B4B' },
        headerTintColor: '#FFFFFF',
      }}
    >
      <RootStack.Screen
        name="Tabs"
        component={AppTabs}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
        options={({ route }) => ({ title: `Session #${route.params.sessionId}` })}
      />
      <RootStack.Screen
        name="BookSession"
        component={BookSessionScreen}
        options={{ presentation: 'modal', title: 'Book Session' }}
      />
    </RootStack.Navigator>
  );
}