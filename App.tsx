import React from 'react';
import { Platform, StatusBar, UIManager } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingsProvider } from './src/context/BookingsContext';
import { FavouritesProvider } from './src/context/FavouritesContext';
import { NotificationsProvider } from './src/context/NotificationsContext';
import { OnboardingProvider } from './src/context/OnboardingContext';
import { ProgressProvider } from './src/context/ProgressContext';
import { AlertHost } from './src/components/AppAlert';
import RootNavigator from './src/navigation/RootNavigator';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <KeyboardProvider>
        <OnboardingProvider>
          <FavouritesProvider>
            <BookingsProvider>
              <ProgressProvider>
                <NotificationsProvider>
                  <NavigationContainer>
                    <RootNavigator />
                  </NavigationContainer>
                  <AlertHost />
                </NotificationsProvider>
              </ProgressProvider>
            </BookingsProvider>
          </FavouritesProvider>
        </OnboardingProvider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}

export default App;
