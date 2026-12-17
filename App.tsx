import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/components/AuthContext';
import { BookingsProvider } from '@/components/BookingsContext';
import RootNavigator from '@/screens/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <BookingsProvider>
        <RootNavigator />
        <StatusBar style="light" />
      </BookingsProvider>
    </AuthProvider>
  );
}