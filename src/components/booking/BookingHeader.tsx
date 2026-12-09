import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme';
import Icon from '../Icon';

const STEPS = ['Date & Time', 'Consultation', 'Payment'];

type Props = {
  avatar: ImageSourcePropType;
  dietitianName: string;
  /** 1–3: how far through the flow we are */
  step: 1 | 2 | 3;
  onBack: () => void;
};

/** "← (avatar) Book Consultation / Dt. Name" + the 3-step progress tracker. */
export default function BookingHeader({ avatar, dietitianName, step, onBack }: Props) {
  return (
    <View>
      <View style={styles.row}>
        <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Icon name="arrowLeft" size={24} strokeWidth={2.3} color={colors.primary} />
        </Pressable>
        <View style={styles.avatarWrap}>
          <Image source={avatar} style={styles.avatar} />
        </View>
        <View style={styles.titles}>
          <Text style={styles.title} numberOfLines={1}>
            Book Consultation
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {dietitianName}
          </Text>
        </View>
      </View>

      <View style={styles.stepper} accessibilityLabel={`Step ${step} of 3, ${STEPS[step - 1]}`}>
        {/* connector lines run between dot centres, behind the dots */}
        {[0, 1].map(i => (
          <View
            key={i}
            style={[styles.line, { left: `${((2 * i + 1) * 100) / 6}%`, width: `${100 / 3}%` }]}
          />
        ))}
        {STEPS.map((label, i) => {
          const reached = i < step;
          return (
            <View key={label} style={styles.step}>
              <View style={styles.dotGap}>
                <View style={[styles.dot, reached ? styles.dotOn : styles.dotOff]}>
                  <View style={[styles.dotCore, !reached && styles.dotCoreOff]} />
                </View>
              </View>
              <Text style={styles.stepLabel} numberOfLines={1}>
                {label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const DOT = 22;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    paddingTop: 8,
  },
  avatarWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: '#CFE8B9',
    marginLeft: 14,
  },
  avatar: { width: '100%', height: '100%' },
  titles: { flex: 1, marginLeft: 12 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.primary },
  subtitle: { marginTop: 2, fontFamily: fonts.medium, fontSize: 12.5, color: colors.textSoft },
  stepper: {
    flexDirection: 'row',
    marginTop: 20,
  },
  step: { flex: 1, alignItems: 'center' },
  // background-coloured ring so the line stops short of each dot, as in the Figma
  dotGap: {
    padding: 8,
    borderRadius: 999,
    backgroundColor: colors.background,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOn: { backgroundColor: colors.primary },
  dotOff: { backgroundColor: '#E1E5E2' },
  dotCore: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.white },
  dotCoreOff: { borderWidth: 2, borderColor: '#C3C9C5' },
  stepLabel: { marginTop: 0, fontFamily: fonts.semiBold, fontSize: 12, color: colors.text },
  line: {
    position: 'absolute',
    top: 8 + DOT / 2,
    height: 1.5,
    backgroundColor: '#C3C9C5',
  },
});
