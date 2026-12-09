import React from 'react';
import {
  Image,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

// Clean background exported from the Figma Onboarding frame (text is rendered on top).
const BG = require('../assets/images/welcome_bg.jpg');

export default function WelcomeScreen({ navigation }: ScreenProps<'Welcome'>) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <Image source={BG} style={[styles.bg, { width, height }]} resizeMode="cover" />

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 28 }]}>
        <Text style={styles.title}>
          Malaysia’s First{'\n'}
          <Text style={styles.titleAccent}>Verified Dietitian</Text>
          {'\n'}Booking App.
        </Text>
        <Text style={styles.desc}>
          Connect with MOH-verified dietitians for personalized, evidence-based
          nutrition care.
        </Text>
        <PrimaryButton
          title="Get Started"
          variant="lime"
          withArrow
          style={styles.cta}
          onPress={() => navigation.navigate('CreateAccount')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.welcomeTeal },
  bg: { position: 'absolute', top: 0, left: 0 },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 29,
    lineHeight: 35,
    color: colors.white,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  titleAccent: { color: colors.lime },
  desc: {
    marginTop: 12,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.white,
    textAlign: 'center',
    opacity: 0.92,
  },
  cta: { alignSelf: 'stretch', marginTop: 28 },
});
