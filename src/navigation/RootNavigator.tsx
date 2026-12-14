// src/navigation/RootNavigator.tsx
import React from 'react';
import { SafeAreaView, StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { MainTabParamList, RootStackParamList } from '@/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

function PlaceholderTabScreen({ title }: { title: string }) {
  return (
    <SafeAreaView style={styles.centered}>
      <Text style={styles.title}>{title}</Text>
    </SafeAreaView>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1E1B4B' },
        headerTintColor: '#FFFFFF',
        tabBarActiveTintColor: '#1E1B4B',
      }}
    >
      <Tabs.Screen
        name="Sessions"
        component={SessionsScreen}
        options={{ title: 'TutorHub' }}
      />
      <Tabs.Screen name="MyBookings" options={{ title: 'My Bookings' }}>
        {() => <PlaceholderTabScreen title="My Bookings" />}
      </Tabs.Screen>
      <Tabs.Screen name="Profile" options={{ title: 'Profile' }}>
        {() => <PlaceholderTabScreen title="Profile" />}
      </Tabs.Screen>
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#1E1B4B' },
          headerTintColor: '#FFFFFF',
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SessionDetails"
          component={SessionDetailsScreen}
          options={{ title: 'Session Details' }}
        />
        <Stack.Screen
          name="BookSession"
          component={BookSessionScreen}
          options={{ title: 'Book Session', presentation: 'modal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#0F172A' },
});