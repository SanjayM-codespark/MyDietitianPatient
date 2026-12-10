import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DoctorSummary, { InfoRow, PaidChip } from '../components/booking/DoctorSummary';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import SuccessBadge from '../components/SuccessBadge';
import { useBookings } from '../context/BookingsContext';
import { formatDate, formatRM, formatTime } from '../data/bookings';
import { useDietitians } from '../context/DietitiansContext';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

export default function BookingConfirmedScreen({ navigation, route }: ScreenProps<'BookingConfirmed'>) {
  const insets = useSafeAreaInsets();
  const { getBooking } = useBookings();
  const { getDietitian } = useDietitians();
  const booking = getBooking(route.params.bookingId);
  const d = booking?.dietitianId ? getDietitian(booking.dietitianId) : undefined;
  const reveal = useRef(new Animated.Value(0)).current;
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (copyTimer.current) {
      clearTimeout(copyTimer.current);
    }
  }, []);

  const goToBookings = () =>
    navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'Bookings' } }] });

  if (!booking || !d) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.missing}>We couldn’t find this booking.</Text>
        <PrimaryButton title="My Bookings" onPress={goToBookings} style={styles.missingBtn} />
      </View>
    );
  }

  const copy = () => {
    Clipboard.setString(booking.code);
    setCopied(true);
    if (copyTimer.current) {
      clearTimeout(copyTimer.current);
    }
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  };

  const showContent = () =>
    Animated.timing(reveal, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.badge}>
          <SuccessBadge onCheck={showContent} scale={0.85} />
        </View>

        <Animated.View
          style={{
            opacity: reveal,
            transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
          }}
        >
          <Text style={styles.title}>Booking{'\n'}Confirmed!</Text>
          <Text style={styles.sub}>
            Your consultation with {d.name} has been successfully booked.
          </Text>

          <Pressable
            onPress={copy}
            style={({ pressed }) => [styles.idChip, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Booking ID ${booking.code}. Tap to copy`}
            accessibilityHint={copied ? 'Copied' : undefined}
          >
            <Text style={styles.idLabel}>Booking ID:</Text>
            <Text style={styles.idValue}>{booking.code}</Text>
            <Icon
              name={copied ? 'check' : 'copy'}
              size={18}
              strokeWidth={copied ? 2.8 : 1.9}
              color={colors.primary}
            />
          </Pressable>
          <Text style={[styles.copied, !copied && styles.copiedHidden]}>Copied to clipboard</Text>

          <View style={styles.card}>
            <DoctorSummary dietitian={d} />
            <View style={styles.divider} />
            <InfoRow label="Consultation Type" value="Online Video Consultation" />
            <InfoRow label="Date" value={formatDate(booking.start)} />
            <InfoRow label="Time" value={`${formatTime(booking.start)} (${booking.durationMins} mins)`} />
            <InfoRow
              label="Paid Amount"
              last
              right={
                <View style={styles.amount}>
                  <Text style={styles.amountText}>{formatRM(booking.amount)}</Text>
                  <PaidChip />
                </View>
              }
            />
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton title="My Bookings" onPress={goToBookings} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  missing: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.text },
  missingBtn: { alignSelf: 'stretch', marginTop: 20 },
  body: { paddingHorizontal: 17, paddingBottom: 24 },
  badge: { alignItems: 'center', marginTop: -6, marginBottom: -18 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
    color: colors.primary,
  },
  sub: {
    marginTop: 8,
    paddingHorizontal: 12,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.textBody,
  },
  idChip: {
    alignSelf: 'center',
    marginTop: 18,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CDEB9D',
    backgroundColor: '#F7FCF0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pressed: { opacity: 0.7 },
  idLabel: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSoft },
  idValue: { fontFamily: fonts.bold, fontSize: 15, letterSpacing: 0.4, color: colors.primary },
  copied: {
    marginTop: 6,
    textAlign: 'center',
    fontFamily: fonts.semiBold,
    fontSize: 11.5,
    color: colors.success,
  },
  copiedHidden: { opacity: 0 },
  card: {
    marginTop: 14,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  divider: { height: 1, backgroundColor: colors.border, marginTop: 12 },
  amount: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  amountText: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text },
  footer: { paddingHorizontal: 17, paddingTop: 12 },
});
