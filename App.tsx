import React, { useCallback } from 'react';
import { Platform, StatusBar, UIManager } from 'react-native';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingsProvider } from './src/context/BookingsContext';
import { DietitiansProvider } from './src/context/DietitiansContext';
import { FavouritesProvider } from './src/context/FavouritesContext';
import { NotificationsProvider } from './src/context/NotificationsContext';
import { OnboardingProvider } from './src/context/OnboardingContext';
import { ProgressProvider } from './src/context/ProgressContext';
import { SessionProvider } from './src/context/SessionContext';
import { AlertHost } from './src/components/AppAlert';
import BookingChangeAlert from './src/components/BookingChangeAlert';
import RootNavigator from './src/navigation/RootNavigator';
import { RootStackParamList } from './src/navigation/types';

const navigationRef = createNavigationContainerRef<RootStackParamList>();

// screens where the cancel / reschedule popup must wait its turn
const NO_POPUP_ROUTES = new Set([
  'Splash',
  'Welcome',
  'CreateAccount',
  'VerifyOtp',
  'BasicDetails',
  'AboutYou',
  'HealthGoals',
  'FoodPreferences',
  'ProfileCompleted',
  'VideoCall',
]);

const canShowPopup = () => {
  const route = navigationRef.isReady() ? navigationRef.getCurrentRoute()?.name : undefined;
  return !!route && !NO_POPUP_ROUTES.has(route);
};
const openBookings = () =>
  navigationRef.isReady() && navigationRef.navigate('Main', { screen: 'Bookings' });
const openBooking = (bookingId: string) =>
  navigationRef.isReady() && navigationRef.navigate('ConsultationDetails', { bookingId });

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

function App() {
  // the API rejected the saved token (expired / logged out elsewhere)
  const onSignedOut = useCallback(() => {
    if (navigationRef.isReady()) {
      navigationRef.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    }
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <KeyboardProvider>
        <OnboardingProvider>
          <SessionProvider onSignedOut={onSignedOut}>
            <DietitiansProvider>
              <FavouritesProvider>
                <BookingsProvider>
                  <ProgressProvider>
                    <NotificationsProvider>
                      <NavigationContainer ref={navigationRef}>
                        <RootNavigator />
                      </NavigationContainer>
                      <BookingChangeAlert
                        canShow={canShowPopup}
                        onViewBookings={openBookings}
                        onViewAppointment={openBooking}
                      />
                      <AlertHost />
                    </NotificationsProvider>
                  </ProgressProvider>
                </BookingsProvider>
              </FavouritesProvider>
            </DietitiansProvider>
          </SessionProvider>
        </OnboardingProvider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}

export default App;
