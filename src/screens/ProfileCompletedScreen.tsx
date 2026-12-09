import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SuccessBadge from '../components/SuccessBadge';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

export default function ProfileCompletedScreen({
  navigation,
}: ScreenProps<'ProfileCompleted'>) {
  const text = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Figma: "After delay" → Home
    const t = setTimeout(
      () => navigation.reset({ index: 0, routes: [{ name: 'Main' }] }),
      3200,
    );
    return () => clearTimeout(t);
  }, [navigation]);

  const showText = () =>
    Animated.timing(text, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

  return (
    <SafeAreaView style={styles.safe}>
      <SuccessBadge onCheck={showText} />

      <Animated.View
        style={[
          styles.copy,
          {
            opacity: text,
            transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
          },
        ]}
      >
        <Text style={styles.title}>Profile{'\n'}Completed!</Text>
        <Text style={styles.desc}>
          Your health profile has been saved successfully. We’ll now personalise
          your nutrition journey based on your details.
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  copy: { marginTop: 36 },
  title: {
    fontFamily: fonts.heading,
    fontSize: 28,
    lineHeight: 35,
    color: colors.primary,
    textAlign: 'center',
  },
  desc: {
    marginTop: 10,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textBody,
    textAlign: 'center',
  },
});
