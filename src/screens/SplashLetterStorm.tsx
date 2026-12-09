import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

/* Kept for comparison — not used. Swap into RootNavigator to use it.
 *
 * "Letter Storm"
 * Every letter of MY DIETITIAN is thrown in from a different edge of the
 * screen — neighbours come from opposite sides — spinning and shrinking as it
 * lands, with a faint lime motion trail. The word bounces once, a lime
 * underline swipes in, the tagline follows, then → Welcome.
 *
 * Background matches the native launch screen (#002C17) for a seamless start.
 */

const WORD = 'MY DIETITIAN';
const LETTERS = WORD.split('');
const LIME_FROM = 3; // "DIETITIAN" is lime, "MY" is white

// launch direction per letter (degrees, 0 = right, 90 = down); space is unused
const ANGLES = [205, 330, 0, 95, 265, 20, 150, 300, 115, 235, 50, 175];
const SPINS = [-200, 160, 0, -140, 220, -180, 120, -240, 180, -120, 200, -160];
// order letters arrive in (scrambled so it feels like a storm, not a wave)
const ORDER = [5, 0, 9, 3, 11, 7, 1, 10, 4, 8, 6];

const FLIGHT_MS = 950;
const STAGGER_MS = 75;
const TRAILS = [
  { lag: 45, opacity: 0.28 },
  { lag: 90, opacity: 0.14 },
];

export default function SplashLetterStorm({ navigation }: ScreenProps<'Splash'>) {
  const { width, height } = useWindowDimensions();
  const distance = Math.hypot(width, height) * 0.62;

  const flight = useRef(LETTERS.map(() => new Animated.Value(0))).current;
  const trails = useRef(LETTERS.map(() => TRAILS.map(() => new Animated.Value(0)))).current;
  const bounce = useRef(new Animated.Value(0)).current;
  const underline = useRef(new Animated.Value(0)).current;
  const tagline = useRef(new Animated.Value(0)).current;
  const outro = useRef(new Animated.Value(0)).current;
  const [rowW, setRowW] = useState(0);

  useEffect(() => {
    const fly = (v: Animated.Value, delay: number) =>
      Animated.timing(v, {
        toValue: 1,
        duration: FLIGHT_MS,
        delay,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      });

    const letterAnims = ORDER.flatMap((letterIndex, n) => {
      const delay = 150 + n * STAGGER_MS;
      return [
        fly(flight[letterIndex], delay),
        ...TRAILS.map((t, k) => fly(trails[letterIndex][k], delay + t.lag)),
      ];
    });

    const anim = Animated.sequence([
      Animated.parallel(letterAnims),
      // the whole word lands with one bounce
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 260, easing: Easing.out(Easing.back(3)), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(underline, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(tagline, { toValue: 1, duration: 380, delay: 200, useNativeDriver: true }),
      ]),
      Animated.delay(550),
      Animated.timing(outro, { toValue: 1, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]);
    anim.start(({ finished }) => finished && navigation.replace('Welcome'));
    return () => anim.stop();
  }, [flight, trails, bounce, underline, tagline, outro, navigation]);

  /** Transform for a letter (or its trail) travelling in from its edge. */
  const flying = (v: Animated.Value, i: number) => {
    const rad = (ANGLES[i] * Math.PI) / 180;
    return [
      { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [Math.cos(rad) * distance, 0] }) },
      { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [Math.sin(rad) * distance, 0] }) },
      { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${SPINS[i]}deg`, '0deg'] }) },
      { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.9, 1] }) },
    ];
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="stage" cx="50%" cy="45%" r="70%">
            <Stop offset="0" stopColor="#0F5A33" />
            <Stop offset="1" stopColor={colors.primary} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#stage)" />
      </Svg>

      <Animated.View
        style={[
          styles.center,
          {
            opacity: outro.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [{ scale: outro.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
          },
        ]}
      >
        <Animated.View
          style={[
            styles.row,
            { transform: [{ scale: bounce.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] }) }] },
          ]}
          onLayout={e => setRowW(e.nativeEvent.layout.width)}
        >
          {LETTERS.map((ch, i) => {
            if (ch === ' ') {
              return <View key={i} style={styles.space} />;
            }
            const color = i >= LIME_FROM ? colors.lime : colors.white;
            return (
              <View key={i}>
                {/* motion trails */}
                {TRAILS.map((t, k) => (
                  <Animated.Text
                    key={k}
                    style={[
                      styles.letter,
                      styles.trail,
                      {
                        color: colors.lime,
                        opacity: trails[i][k].interpolate({
                          inputRange: [0, 0.1, 0.85, 1],
                          outputRange: [0, t.opacity, t.opacity, 0],
                        }),
                        transform: flying(trails[i][k], i),
                      },
                    ]}
                  >
                    {ch}
                  </Animated.Text>
                ))}
                <Animated.Text
                  style={[
                    styles.letter,
                    {
                      color,
                      opacity: flight[i].interpolate({ inputRange: [0, 0.08, 1], outputRange: [0, 1, 1] }),
                      transform: flying(flight[i], i),
                    },
                  ]}
                >
                  {ch}
                </Animated.Text>
              </View>
            );
          })}
        </Animated.View>

        {/* lime underline swipes in from the left */}
        <Animated.View
          style={[
            styles.underline,
            {
              width: rowW * 0.62,
              transform: [{ scaleX: underline }],
            },
          ]}
        />

        <Animated.Text
          style={[
            styles.tagline,
            {
              opacity: tagline,
              transform: [{ translateY: tagline.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
            },
          ]}
        >
          Eat well. Live well.
        </Animated.Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // must match the native launch screen colour exactly
  root: { flex: 1, backgroundColor: colors.primary, overflow: 'hidden' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 30 },
  row: { flexDirection: 'row', alignItems: 'center' },
  letter: {
    fontFamily: fonts.headingHeavy,
    fontSize: 36,
    letterSpacing: 0.5,
  },
  trail: { position: 'absolute', left: 0, top: 0 },
  space: { width: 12 },
  underline: {
    height: 5,
    borderRadius: 3,
    marginTop: 10,
    backgroundColor: colors.lime,
    transformOrigin: 'left',
  },
  tagline: {
    marginTop: 14,
    fontFamily: fonts.medium,
    fontSize: 14,
    letterSpacing: 0.5,
    color: 'rgba(255,255,255,0.72)',
  },
});
