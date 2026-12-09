import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors } from '../theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const STAGE = 220; // area the badge + sparkles live in
const BADGE = 116;
const HALO = 156;
const CHECK_LENGTH = 58;

// Sparkles that burst out once the tick lands: angle (deg), distance, size, shape.
const SPARKLES: { angle: number; dist: number; size: number; star: boolean }[] = [
  { angle: -90, dist: 96, size: 14, star: true },
  { angle: -35, dist: 100, size: 8, star: false },
  { angle: 10, dist: 98, size: 12, star: true },
  { angle: 55, dist: 94, size: 7, star: false },
  { angle: 100, dist: 100, size: 10, star: true },
  { angle: 145, dist: 96, size: 8, star: false },
  { angle: 190, dist: 100, size: 13, star: true },
  { angle: 235, dist: 94, size: 7, star: false },
];

function Sparkle({ size, star }: { size: number; star: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {star ? (
        <Path
          d="M12 0c.8 6.4 5.6 11.2 12 12-6.4.8-11.2 5.6-12 12-.8-6.4-5.6-11.2-12-12C6.4 11.2 11.2 6.4 12 0z"
          fill={colors.primary}
        />
      ) : (
        <Circle cx={12} cy={12} r={12} fill={colors.lime} />
      )}
    </Svg>
  );
}

type Props = {
  /** Called the moment the tick finishes drawing — use it to fade in copy. */
  onCheck?: () => void;
  /** Scales the whole badge (1 = 220pt stage). */
  scale?: number;
};

/**
 * Brand success animation: dark-green badge springs in with a lime halo, the
 * lime tick draws itself, sparkles burst out and soft ripples keep pulsing.
 * Used on Profile Completed and Booking Confirmed.
 */
export default function SuccessBadge({ onCheck, scale = 1 }: Props) {
  const badge = useRef(new Animated.Value(0)).current;
  const halo = useRef(new Animated.Value(0)).current;
  const check = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const ripples = useRef([new Animated.Value(0), new Animated.Value(0)]).current;
  const onCheckRef = useRef(onCheck);
  onCheckRef.current = onCheck;

  useEffect(() => {
    const intro = Animated.sequence([
      Animated.parallel([
        Animated.spring(badge, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
        Animated.timing(halo, {
          toValue: 1,
          duration: 500,
          delay: 80,
          easing: Easing.out(Easing.back(1.6)),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(check, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false, // strokeDashoffset can't use the native driver
      }),
    ]);
    intro.start(({ finished }) => {
      if (!finished) {
        return;
      }
      onCheckRef.current?.();
      Animated.timing(burst, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });

    const loops = ripples.map((r, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(600 + i * 700),
          Animated.timing(r, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(r, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ),
    );
    loops.forEach(l => l.start());

    return () => {
      intro.stop();
      loops.forEach(l => l.stop());
    };
  }, [badge, halo, check, burst, ripples]);

  return (
    <View style={[styles.stage, { transform: [{ scale }] }]}>
      {ripples.map((r, i) => (
        <Animated.View
          key={i}
          style={[
            styles.ripple,
            {
              opacity: r.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
              transform: [{ scale: r.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] }) }],
            },
          ]}
        />
      ))}

      <Animated.View
        style={[
          styles.halo,
          {
            opacity: halo.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }),
            transform: [{ scale: halo }],
          },
        ]}
      />

      {SPARKLES.map((s, i) => {
        const rad = (s.angle * Math.PI) / 180;
        return (
          <Animated.View
            key={i}
            style={[
              styles.sparkle,
              {
                opacity: burst.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0.85] }),
                transform: [
                  { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [Math.cos(rad) * 50, Math.cos(rad) * s.dist] }) },
                  { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [Math.sin(rad) * 50, Math.sin(rad) * s.dist] }) },
                  { scale: burst.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.2, 1.2, 1] }) },
                ],
              },
            ]}
          >
            <Sparkle size={s.size} star={s.star} />
          </Animated.View>
        );
      })}

      <Animated.View
        style={[
          styles.badge,
          {
            transform: [
              { scale: badge },
              { rotate: badge.interpolate({ inputRange: [0, 1], outputRange: ['-30deg', '0deg'] }) },
            ],
          },
        ]}
      >
        <Svg width={BADGE} height={BADGE} viewBox="0 0 116 116">
          <Defs>
            <LinearGradient id="successBadge" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#0E5A33" />
              <Stop offset="1" stopColor={colors.primary} />
            </LinearGradient>
          </Defs>
          <Circle cx={58} cy={58} r={58} fill="url(#successBadge)" />
          <Circle cx={58} cy={58} r={51} fill="none" stroke={colors.lime} strokeOpacity={0.2} strokeWidth={2} />
          <AnimatedPath
            d="M38 59l14 14 27-29"
            stroke={colors.lime}
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeOpacity={check.interpolate({ inputRange: [0, 0.02, 1], outputRange: [0, 1, 1] })}
            strokeDasharray={CHECK_LENGTH}
            strokeDashoffset={check.interpolate({ inputRange: [0, 1], outputRange: [CHECK_LENGTH, 0] })}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

export const SUCCESS_BADGE_SIZE = STAGE;

const styles = StyleSheet.create({
  stage: {
    width: STAGE,
    height: STAGE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    width: HALO,
    height: HALO,
    borderRadius: HALO / 2,
    borderWidth: 2,
    borderColor: colors.lime,
  },
  halo: {
    position: 'absolute',
    width: HALO,
    height: HALO,
    borderRadius: HALO / 2,
    backgroundColor: colors.lime,
  },
  sparkle: { position: 'absolute' },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
});
