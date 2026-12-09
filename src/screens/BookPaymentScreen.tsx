import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BookingHeader from '../components/booking/BookingHeader';
import DoctorSummary, { InfoRow } from '../components/booking/DoctorSummary';
import FpxLogo from '../components/booking/FpxLogo';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import { useBookings } from '../context/BookingsContext';
import { formatRM, PaymentMethod } from '../data/bookings';
import { getDietitian } from '../data/dietitians';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

export default function BookPaymentScreen({ navigation, route }: ScreenProps<'BookPayment'>) {
  const insets = useSafeAreaInsets();
  const { dietitianId, startISO, area, notes } = route.params;
  const d = getDietitian(dietitianId);
  const { walletBalance, createBooking, isSlotTaken } = useBookings();
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
  }, []);

  // don't let the patient back out while the payment is processing
  useEffect(
    () =>
      navigation.addListener('beforeRemove', e => {
        if (paying && e.data.action.type !== 'RESET') {
          e.preventDefault();
        }
      }),
    [navigation, paying],
  );

  if (!d) {
    return null;
  }

  const total = d.price;
  const walletShort = walletBalance < total;

  const pay = () => {
    if (!method || paying) {
      return;
    }
    const start = new Date(startISO);
    // the slot may have been taken while the patient was on this screen
    if (isSlotTaken(d.id, start)) {
      setError('Sorry, this time slot was just booked. Please choose another time.');
      return;
    }
    setError(null);
    setPaying(true);
    // TODO: hand off to the FPX / card gateway and wait for its result
    timer.current = setTimeout(() => {
      const booking = createBooking({ dietitian: d, start, area, notes, method });
      navigation.reset({
        index: 1,
        routes: [{ name: 'Main' }, { name: 'BookingConfirmed', params: { bookingId: booking.id } }],
      });
    }, 1200);
  };

  const methods: {
    id: PaymentMethod;
    label: string;
    sub?: string;
    icon: React.ReactNode;
    disabled?: boolean;
  }[] = [
    { id: 'fpx', label: 'FPX (Online Banking)', icon: <FpxLogo height={16} /> },
    {
      id: 'card',
      label: 'Credit/Debit Card',
      icon: <Icon name="creditCard" size={26} strokeWidth={1.6} color={colors.text} />,
    },
    {
      id: 'wallet',
      label: 'E-Wallet',
      sub: walletShort
        ? `Wallet Balance: ${formatRM(walletBalance)} · Insufficient balance`
        : `Wallet Balance: ${formatRM(walletBalance)}`,
      icon: <Icon name="wallet" size={26} strokeWidth={1.6} color={colors.text} />,
      disabled: walletShort,
    },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <BookingHeader
        avatar={d.avatar}
        dietitianName={d.name}
        step={3}
        onBack={() => !paying && navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.section}>Booking Summary</Text>
        <View style={styles.card}>
          <DoctorSummary dietitian={d} />
          <View style={styles.divider} />
          <InfoRow label="Consultation Fee" value={formatRM(d.price)} last />
          <View style={styles.total}>
            <Text style={styles.totalLabel}>Total Payable</Text>
            <Text style={styles.totalValue}>{formatRM(total)}</Text>
          </View>
        </View>

        <Text style={styles.section}>Payment Method</Text>
        <View style={[styles.card, styles.methods]}>
          {methods.map((m, i) => {
            const on = method === m.id;
            return (
              <Pressable
                key={m.id}
                disabled={m.disabled || paying}
                onPress={() => setMethod(m.id)}
                style={[styles.method, i < methods.length - 1 && styles.methodDivider, m.disabled && styles.methodOff]}
                accessibilityRole="radio"
                accessibilityState={{ checked: on, disabled: m.disabled }}
                accessibilityLabel={m.sub ? `${m.label}, ${m.sub}` : m.label}
              >
                <View style={styles.methodIcon}>{m.icon}</View>
                <View style={styles.methodText}>
                  <Text style={styles.methodLabel}>{m.label}</Text>
                  {!!m.sub && (
                    <Text style={[styles.methodSub, m.disabled && styles.methodSubWarn]}>{m.sub}</Text>
                  )}
                </View>
                <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
              </Pressable>
            );
          })}
        </View>

        {!!error && (
          <View style={styles.error}>
            <Icon name="info" size={16} strokeWidth={1.8} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton title="Pay Now" onPress={pay} disabled={!method} loading={paying} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { paddingHorizontal: 17, paddingBottom: 24 },
  section: { marginTop: 20, marginBottom: 12, fontFamily: fonts.bold, fontSize: 15.5, color: colors.primary },
  card: {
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
  total: {
    marginTop: 6,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#EEF8E3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textSoft },
  totalValue: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  methods: { paddingVertical: 4 },
  method: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  methodDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  methodOff: { opacity: 0.55 },
  methodIcon: { width: 56, alignItems: 'flex-start', justifyContent: 'center' },
  methodText: { flex: 1 },
  methodLabel: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  methodSub: { marginTop: 3, fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSoft },
  methodSubWarn: { color: colors.danger },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  error: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.dangerTint,
  },
  errorText: { flex: 1, fontFamily: fonts.semiBold, fontSize: 12, color: colors.danger },
  footer: { paddingHorizontal: 17, paddingTop: 12 },
});
