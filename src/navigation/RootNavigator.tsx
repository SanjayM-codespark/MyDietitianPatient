import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme';
import { RootStackParamList } from './types';
import SplashScreen from '../screens/SplashScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import CreateAccountScreen from '../screens/CreateAccountScreen';
import VerifyOtpScreen from '../screens/VerifyOtpScreen';
import BasicDetailsScreen from '../screens/BasicDetailsScreen';
import AboutYouScreen from '../screens/AboutYouScreen';
import HealthGoalsScreen from '../screens/HealthGoalsScreen';
import FoodPreferencesScreen from '../screens/FoodPreferencesScreen';
import ProfileCompletedScreen from '../screens/ProfileCompletedScreen';
import MainTabs from './MainTabs';
import FavoritesScreen from '../screens/FavoritesScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import DietitianDetailsScreen from '../screens/DietitianDetailsScreen';
import CompareSelectScreen from '../screens/CompareSelectScreen';
import ComparingScreen from '../screens/ComparingScreen';
import ComparisonScreen from '../screens/ComparisonScreen';
import ConsultationDetailsScreen from '../screens/ConsultationDetailsScreen';
import VideoCallScreen from '../screens/VideoCallScreen';
import ConsultationFeedbackScreen from '../screens/ConsultationFeedbackScreen';
import BookDateTimeScreen from '../screens/BookDateTimeScreen';
import BookConsultationScreen from '../screens/BookConsultationScreen';
import BookPaymentScreen from '../screens/BookPaymentScreen';
import BookingConfirmedScreen from '../screens/BookingConfirmedScreen';
import WalletScreen from '../screens/WalletScreen';
import TopUpScreen from '../screens/TopUpScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ReviewsScreen from '../screens/ReviewsScreen';
import ArticlesScreen from '../screens/ArticlesScreen';
import ArticleScreen from '../screens/ArticleScreen';
import ProgressLogScreen from '../screens/ProgressLogScreen';
import AddProgressLogScreen from '../screens/AddProgressLogScreen';
import ProgressDetailScreen from '../screens/ProgressDetailScreen';
import PageScreen from '../screens/PageScreen';
import SupportScreen from '../screens/SupportScreen';
import NewTicketScreen from '../screens/NewTicketScreen';
import TicketScreen from '../screens/TicketScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'none' }} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
      <Stack.Screen name="VerifyOtp" component={VerifyOtpScreen} />
      <Stack.Screen name="BasicDetails" component={BasicDetailsScreen} />
      <Stack.Screen name="AboutYou" component={AboutYouScreen} />
      <Stack.Screen name="HealthGoals" component={HealthGoalsScreen} />
      <Stack.Screen name="FoodPreferences" component={FoodPreferencesScreen} />
      <Stack.Screen
        name="ProfileCompleted"
        component={ProfileCompletedScreen}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen
        name="Main"
        component={MainTabs}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen name="Favorites" component={FavoritesScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="DietitianDetails" component={DietitianDetailsScreen} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} />
      <Stack.Screen name="CompareDietitians" component={CompareSelectScreen} />
      <Stack.Screen
        name="Comparing"
        component={ComparingScreen}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen name="Comparison" component={ComparisonScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="BookDateTime" component={BookDateTimeScreen} />
      <Stack.Screen name="BookConsultation" component={BookConsultationScreen} />
      <Stack.Screen name="BookPayment" component={BookPaymentScreen} />
      <Stack.Screen
        name="BookingConfirmed"
        component={BookingConfirmedScreen}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen name="ConsultationDetails" component={ConsultationDetailsScreen} />
      <Stack.Screen
        name="VideoCall"
        component={VideoCallScreen}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen name="ConsultationFeedback" component={ConsultationFeedbackScreen} />
      <Stack.Screen name="Wallet" component={WalletScreen} />
      <Stack.Screen name="TopUp" component={TopUpScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Articles" component={ArticlesScreen} />
      <Stack.Screen name="Article" component={ArticleScreen} />
      <Stack.Screen name="ProgressLog" component={ProgressLogScreen} />
      <Stack.Screen name="AddProgressLog" component={AddProgressLogScreen} />
      <Stack.Screen name="ProgressDetail" component={ProgressDetailScreen} />
      <Stack.Screen name="Page" component={PageScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="NewTicket" component={NewTicketScreen} />
      <Stack.Screen name="Ticket" component={TicketScreen} />
    </Stack.Navigator>
  );
}
