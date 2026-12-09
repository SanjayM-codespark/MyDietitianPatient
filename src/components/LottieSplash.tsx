import React, { useRef } from 'react';
import { Animated, Easing, StatusBar, StyleSheet, View } from 'react-native';
import LottieView, { AnimationObject } from 'lottie-react-native';
import { colors, fonts } from '../theme';

type Props = {
  /** The Lottie .json, e.g. require('../assets/lottie/splash.json') */
  source: AnimationObject | { uri: string };
  /** Called after the animation + wordmark have played. */
  onDone: () => void;
  size?: number;
  background?: string;
  dark?: boolean;
};

/**
 * Plays a designer-made Lottie animation, then the MY DIETITIAN wordmark
 * rises in underneath, then calls onDone.
 */
export default function LottieSplash({
  source,
  onDone,
  size = 260,
  background = '#F9FCFE',
  dark = false,
}: Props) {
  const word = useRef(new Animated.Value(0)).current;
  const finished = useRef(false);

  const showWordmark = () => {
    if (finished.current) {
      return;
    }
    finished.current = true;
    Animated.sequence([
      Animated.timing(word, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: true,
      }),
      Animated.delay(700),
    ]).start(({ finished: ok }) => ok && onDone());
  };

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <LottieView
        source={source}
        autoPlay
        loop={false}
        resizeMode="contain"
        style={{ width: size, height: size }}
        onAnimationFinish={showWordmark}
        onAnimationFailure={showWordmark}
      />
      <Animated.Text
        style={[
          styles.word,
          { color: dark ? colors.white : colors.primary },
          {
            opacity: word,
            transform: [
              { translateY: word.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
            ],
          },
        ]}
      >
        MY DIETITIAN
      </Animated.Text>
      <Animated.Text style={[styles.tagline, { opacity: word }]}>
        Eat well. Live well.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  word: {
    marginTop: 12,
    fontFamily: fonts.headingHeavy,
    fontSize: 30,
    letterSpacing: 0.6,
  },
  tagline: {
    marginTop: 6,
    fontFamily: fonts.medium,
    fontSize: 14,
    letterSpacing: 0.3,
    color: colors.textMuted,
  },
});
