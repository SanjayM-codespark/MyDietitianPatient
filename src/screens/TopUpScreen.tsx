import React, { useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardToolbar } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage, isApiError } from '../api/client';
import { appAlert } from '../components/AppAlert';
import FpxLogo from '../components/booking/FpxLogo';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { useBookings } from '../context/BookingsContext';
import { formatRM } from '../data/bookings';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

// limits from POST /wallet/top-up
const MIN = 10;
const MAX = 5000;
const QUICK = [50, 100, 200, 500];

type Method = 'fpx' | 'card';

// Add money to the E-Wallet with FPX or a card.
export default function TopUpScreen({ navigation }: ScreenProps<'TopUp'>) {
  const insets = useSafeAreaInsets();
  const { walletBalance, topUp } = useBookings();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<Method | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const value = Number(amount);
  const amountError =
    amount && (value < MIN || value > MAX) ? `Enter an amount between RM ${MIN} and RM ${MAX}.` : null;
  const valid = !!amount && !amountError && !!method;

  const pay = async () => {
    if (!valid || !method || paying) {
      return;
    }
    setError(null);
    setPaying(true);
    try {
      const balance = await topUp(value, method);
      appAlert(
        'Top-up successful',
        `${formatRM(value)} has been added. Your balance is now ${formatRM(balance)}.`,
        [{ text: 'Done', onPress: () => navigation.goBack() }],
        { tone: 'success', icon: 'wallet' },
      );
    } catch (e) {
      setError(isApiError(e) ? e.field('amount') ?? e.field('method') ?? e.message : errorMessage(e));
    } finally {
      setPaying(false);
    }
  };

  const methods: { id: Method; label: string; icon: React.ReactNode }[] = [
    { id: 'fpx', label: 'FPX (Online Banking)', icon: <FpxLogo height={16} /> },
    {
      id: 'card',
      label: 'Credit/Debit Card',
      icon: <Icon name="creditCard" size={26} strokeWidth={1.6} color={colors.text} />,
    },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Top Up Wallet" onBack={() => !paying && navigation.goBack()} />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.balance}>
          <Text style={styles.balanceLabel}>Current Balance</Text>
          <Text style={styles.balanceValue}>{formatRM(walletBalance)}</Text>
        </View>

        <Text style={styles.section}>Amount</Text>
        <View style={[styles.amountBox, !!amountError && styles.amountBoxError]}>
          <Text style={styles.currency}>RM</Text>
          <TextInput
            value={amount}
            onChangeText={t => setAmount(t.replace(/[^0-9]/g, '').replace(/^0+/, '').slice(0, 4))}
            placeholder="0"
            placeholderTextColor={colors.placeholder}
            keyboardType="number-pad"
            style={styles.amountInput}
            accessibilityLabel="Top-up amount in RM"
          />
        </View>
        {amountError ? (
          <Text style={styles.hintError}>{amountError}</Text>
        ) : (
          <Text style={styles.hint}>
            Min RM {MIN} · Max RM {MAX.toLocaleString()}
          </Text>
        )}
        <View style={styles.quick}>
          {QUICK.map(q => {
            const on = value === q;
            return (
              <Pressable
                key={q}
                onPress={() => setAmount(String(q))}
                style={[styles.chip, on && styles.chipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>RM {q}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Payment Method</Text>
        <View style={styles.card}>
          {methods.map((m, i) => {
            const on = method === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => setMethod(m.id)}
                disabled={paying}
                style={[styles.method, i < methods.length - 1 && styles.methodDivider]}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={m.label}
              >
                <View style={styles.methodIcon}>{m.icon}</View>
                <Text style={styles.methodLabel}>{m.label}</Text>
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
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton
          title={value >= MIN && !amountError ? `Top Up ${formatRM(value)}` : 'Top Up'}
          onPress={pay}
          disabled={!valid}
          loading={paying}
        />
      </View>

      <KeyboardToolbar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  body: { paddingHorizontal: 17, paddingTop: 8, paddingBottom: 24 },
  balance: { padding: 18, borderRadius: 16, backgroundColor: colors.primary },
  balanceLabel: { fontFamily: fonts.medium, fontSize: 13, color: '#B9CFC3' },
  balanceValue: { marginTop: 4, fontFamily: fonts.bold, fontSize: 26, color: colors.lime },
  section: { marginTop: 22, marginBottom: 12, fontFamily: fonts.bold, fontSize: 15.5, color: colors.primary },
  amountBox: {
    height: 64,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  amountBoxError: { borderColor: colors.danger },
  currency: { fontFamily: fonts.bold, fontSize: 20, color: colors.textSoft },
  amountInput: { flex: 1, height: '100%', padding: 0, fontFamily: fonts.bold, fontSize: 26, color: colors.text },
  hint: { marginTop: 8, fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
  hintError: { marginTop: 8, fontFamily: fonts.semiBold, fontSize: 12, color: colors.danger },
  quick: { flexDirection: 'row', gap: 8, marginTop: 14 },
  chip: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D6EEAE',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  chipTextOn: { color: colors.white },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 4,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  method: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12 },
  methodDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  methodIcon: { width: 56, alignItems: 'flex-start', justifyContent: 'center' },
  methodLabel: { flex: 1, fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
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
  footer: { paddingHorizontal: 17, paddingTop: 8 },
});
