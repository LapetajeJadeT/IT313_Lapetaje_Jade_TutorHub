import { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Sessions: undefined;
  Bookings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  Main: NavigatorScreenParams<TabParamList>;
  SessionDetails: { sessionId: number };
  BookSession: { sessionId: number };
};

export type MainTabParamList = TabParamList;