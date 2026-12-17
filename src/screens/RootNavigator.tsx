import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../components/AuthContext';
import { useBookings } from '../components/BookingsContext';
import { RootStackParamList, TabParamList } from '../types/navigation';
import LoginScreen from './LoginScreen';
import SignUpScreen from './SignUpScreen';
import { SessionsScreen } from './SessionsScreen';
import SessionDetailsScreen from './SessionDetailsScreen';
import BookSessionScreen from './BookSessionScreen';
import MyBookingsScreen from './MyBookingsScreen';
import ProfileScreen from './ProfileScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const NAVY = '#1E1B4B';
const headerOptions = {
  headerStyle: { backgroundColor: NAVY },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '700' as const },
};

function Tabs() {
  const { bookings } = useBookings();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerOptions,
        tabBarActiveTintColor: NAVY,
        tabBarIcon: ({ color, size }) => {
          const name =
            route.name === 'Sessions' ? 'people' : route.name === 'Bookings' ? 'checkmark-circle' : 'person-circle';
          return <Ionicons name={name as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Sessions" component={SessionsScreen} options={{ title: 'TutorHub' }} />
      <Tab.Screen
        name="Bookings"
        component={MyBookingsScreen}
        options={{ title: 'My Bookings', tabBarBadge: bookings.length > 0 ? bookings.length : undefined }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={NAVY} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={headerOptions}>
        {session ? (
          <>
            <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="SessionDetails" component={SessionDetailsScreen} options={{ title: 'Session' }} />
            <Stack.Screen
              name="BookSession"
              component={BookSessionScreen}
              options={{ title: 'Book session', presentation: 'modal' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="SignUp" component={SignUpScreen} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}