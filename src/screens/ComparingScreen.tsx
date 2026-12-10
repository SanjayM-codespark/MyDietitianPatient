import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageSourcePropType,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { compareDietitians } from '../api/patient';
import { useDietitians } from '../context/DietitiansContext';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

const DURATION = 1800;

/** A profile card in the illustration: round photo + placeholder text lines. */
function ProfileCard({ source, style }: { source: ImageSourcePropType; style: ViewStyle }) {
  return (
    <View style={[styles.profile, style]}>
      <Image source={source} style={styles.profilePhoto} />
      <View style={[styles.line, styles.lineLong]} />
      <View style={[styles.line, styles.lineLong]} />
      <View style={[styles.line, styles.lineShort]} />
    </View>
  );
}

// Interstitial between selecting and the comparison table, while
// GET /dietitians/compare refreshes everyone's figures.
export default function ComparingScreen({ navigation, route }: ScreenProps<'Comparing'>) {
  const insets = useSafeAreaInsets();
  const { ids } = route.params;
  const [trackW, setTrackW] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const { getDietitian, remember } = useDietitians();
  const first = getDietitian(ids[0]);
  const second = getDietitian(ids[1]);

  useEffect(() => {
    let animDone = false;
    let dataDone = false;
    const next = () => animDone && dataDone && navigation.replace('Comparison', { ids });
    compareDietitians(ids)
      .then(res => remember(res.data))
      .catch(() => {}) // the cached figures are still fine to show
      .finally(() => {
        dataDone = true;
        next();
      });
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: DURATION,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: false,
    });
    anim.start(({ finished }) => {
      if (finished) {
        animDone = true;
        next();
      }
    });
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids, navigation, progress]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.title}>Comparing Dietitians</Text>

      <View style={styles.art}>
        <View style={styles.blob} />
        <Svg width={60} height={30} style={styles.sparks}>
          <Path d="M14 22L8 12M30 18V4M46 22l6-10" stroke="#5DBB2F" strokeWidth={4} strokeLinecap="round" />
        </Svg>
        {first && <ProfileCard source={first.avatar} style={styles.cardLeft} />}
        {second && <ProfileCard source={second.avatar} style={styles.cardRight} />}
        <View style={styles.swap}>
          <Svg width={34} height={34} viewBox="0 0 24 24">
            <Path
              d="M5 9h13M14.5 5.5L18 9l-3.5 3.5M19 15H6M9.5 11.5L6 15l3.5 3.5"
              stroke={colors.white}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </View>
      </View>

      <Text style={styles.heading}>Preparing Comparison...</Text>
      <Text style={styles.body}>We're matching the selected dietitians based on key details.</Text>

      <View style={styles.track} onLayout={e => setTrackW(e.nativeEvent.layout.width)}>
        <Animated.View
          style={[
            styles.fill,
            { width: progress.interpolate({ inputRange: [0, 1], outputRange: [0, trackW] }) },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, alignItems: 'center', paddingHorizontal: 30 },
  title: { marginTop: 70, fontFamily: fonts.bold, fontSize: 22, color: colors.primary },
  art: { width: 300, height: 280, marginTop: 40, alignItems: 'center', justifyContent: 'center' },
  blob: {
    position: 'absolute',
    width: 270,
    height: 230,
    borderRadius: 120,
    backgroundColor: '#E5F6CF',
    transform: [{ rotate: '-12deg' }],
  },
  sparks: { position: 'absolute', top: 0 },
  profile: {
    position: 'absolute',
    width: 136,
    height: 172,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    paddingTop: 16,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  cardLeft: { left: 22, top: 56, transform: [{ rotate: '-6deg' }] },
  cardRight: { left: 144, top: 44, transform: [{ rotate: '6deg' }] },
  profilePhoto: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#E6E7E5', marginBottom: 16 },
  line: { height: 6, borderRadius: 3, backgroundColor: '#D9DEE0', marginBottom: 8 },
  lineLong: { width: 96 },
  lineShort: { width: 66 },
  swap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#3FAE2A',
    borderWidth: 4,
    borderColor: '#D7F2B8',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    elevation: 6,
  },
  heading: { marginTop: 44, fontFamily: fonts.bold, fontSize: 20, color: colors.primary },
  body: {
    marginTop: 12,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.textBody,
  },
  track: {
    alignSelf: 'stretch',
    height: 6,
    marginTop: 44,
    borderRadius: 3,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 3, backgroundColor: colors.primary },
});
