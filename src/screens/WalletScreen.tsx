import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import { useBookings } from '../context/BookingsContext';
import { formatShortDate, formatTime } from '../data/bookings';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

const signedRM = (amount: number) =>
  `${amount >= 0 ? '+' : '−'}RM ${Math.abs(amount).toFixed(2)}`;

export default function WalletScreen({ navigation }: ScreenProps<'Wallet'>) {
  const insets = useSafeAreaInsets();
  const { transactions } = useBookings();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="My Wallet" onBack={() => navigation.goBack()} />

      {transactions.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="wallet" size={42} strokeWidth={1.5} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No transactions yet</Text>
          <Text style={styles.emptySub}>Refunds and E-Wallet payments will appear here.</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            {transactions.map((item, index) => (
              <View
                key={item.id}
                style={[styles.rowInner, index < transactions.length - 1 && styles.divider]}
                accessible
                accessibilityLabel={`${item.title}, ${item.subtitle}, ${formatShortDate(item.date)}, ${signedRM(item.amount)}`}
              >
                <Icon name="calendarTab" size={22} strokeWidth={1.7} color={colors.text} />
                <View style={styles.texts}>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.sub} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                  <Text style={styles.sub}>
                    {formatShortDate(item.date)}, {formatTime(item.date)}
                  </Text>
                </View>
                <Text style={[styles.amount, item.amount < 0 && styles.amountOut]}>
                  {signedRM(item.amount)}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: 17, paddingTop: 14 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  texts: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: 14, color: colors.text, marginBottom: 4 },
  sub: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textBody },
  amount: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.primary },
  amountOut: { color: colors.danger },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyTitle: { marginTop: 14, fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  emptySub: { marginTop: 4, fontFamily: fonts.regular, fontSize: 13, textAlign: 'center', color: colors.textMuted },
});
