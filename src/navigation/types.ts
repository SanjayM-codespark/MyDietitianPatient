import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type MainTabParamList = {
  Home: undefined;
  /** expertise: preset filter from Home; key: makes the same preset re-apply */
  Search: { expertise?: string; key?: number } | undefined;
  Bookings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  CreateAccount: undefined;
  VerifyOtp: { contact: string };
  BasicDetails: undefined;
  AboutYou: undefined;
  HealthGoals: undefined;
  FoodPreferences: undefined;
  ProfileCompleted: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Favorites: undefined;
  Notifications: undefined;
  DietitianDetails: { dietitianId: string };
  // Compare flow — ids[0] is the dietitian the user started from
  CompareDietitians: { dietitianId: string };
  Comparing: { ids: string[] };
  Comparison: { ids: string[] };
  // Booking flow — dates travel as ISO strings (navigation params must be serialisable)
  BookDateTime: { dietitianId: string };
  BookConsultation: { dietitianId: string; startISO: string };
  BookPayment: { dietitianId: string; startISO: string; area: string; notes: string };
  BookingConfirmed: { bookingId: string };
  ConsultationDetails: { bookingId: string };
  VideoCall: { bookingId: string };
  ConsultationFeedback: { bookingId: string };
  Wallet: undefined;
  ProgressLog: undefined;
  AddProgressLog: undefined;
  ProgressDetail: { week: number };
};

export type ScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;
