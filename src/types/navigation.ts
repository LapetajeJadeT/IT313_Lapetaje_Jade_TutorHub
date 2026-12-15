export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppTabsParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: undefined;
  SessionDetails: { sessionId: number };
  BookSession: { sessionId: number };
};