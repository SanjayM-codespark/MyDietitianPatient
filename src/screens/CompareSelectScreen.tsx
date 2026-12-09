import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import { DIETITIANS, getDietitian, MAX_COMPARE } from '../data/dietitians';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

export default function CompareSelectScreen({ navigation, route }: ScreenProps<'CompareDietitians'>) {
  const insets = useSafeAreaInsets();
  const base = getDietitian(route.params.dietitianId);
  const others = DIETITIANS.filter(d => d.id !== route.params.dietitianId);
  // pre-select as many as fit, like the Figma
  const [selected, setSelected] = useState<string[]>(() =>
    others.slice(0, MAX_COMPARE).map(d => d.id),
  );

  if (!base) {
    return (
      <View style={[styles.root, styles.missing]}>
        <Text style={styles.subtitle}>This dietitian is no longer available.</Text>
      </View>
    );
  }

  const toggle = (id: string) =>
    setSelected(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : prev.length < MAX_COMPARE
        ? [...prev, id]
        : prev,
    );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.back}
        >
          <Icon name="arrowLeft" size={24} strokeWidth={2.3} color={colors.primary} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.title}>Compare Dietitians</Text>
          <Text style={styles.subtitle}>
            Select up to {MAX_COMPARE} dietitians to compare with {base.name}.
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.baseCard}>
          <Image source={base.avatar} style={styles.avatar} />
          <View style={styles.texts}>
            <Text style={styles.name} numberOfLines={1}>
              {base.name}
            </Text>
            <Text style={styles.role} numberOfLines={1}>
              {base.role}
            </Text>
          </View>
          <View style={styles.selectedPill}>
            <Text style={styles.selectedText}>Selected</Text>
            <View style={styles.selectedCheck}>
              <Icon name="check" size={10} strokeWidth={3.2} color={colors.primary} />
            </View>
          </View>
        </View>

        <Text style={styles.section}>Choose Dietitian to Compare</Text>

        {others.map(d => {
          const on = selected.includes(d.id);
          const blocked = !on && selected.length >= MAX_COMPARE;
          return (
            <Pressable
              key={d.id}
              onPress={() => toggle(d.id)}
              disabled={blocked}
              style={({ pressed }) => [styles.card, blocked && styles.blocked, pressed && styles.pressed]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on, disabled: blocked }}
              accessibilityLabel={`${d.name}, ${d.role}`}
            >
              <Image source={d.portrait} style={styles.avatarRound} />
              <View style={styles.texts}>
                <Text style={styles.cardName} numberOfLines={1}>
                  {d.name}
                </Text>
                <Text style={styles.cardRole} numberOfLines={1}>
                  {d.role}
                </Text>
                <View style={styles.ratingRow}>
                  <Icon name="star" size={13} color={colors.star} />
                  <Text style={styles.rating}>
                    {d.rating} <Text style={styles.reviews}>({d.reviews} reviews)</Text>
                  </Text>
                </View>
              </View>
              <View style={[styles.checkbox, on && styles.checkboxOn]}>
                {on && <Icon name="check" size={13} strokeWidth={3} color={colors.white} />}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton
          title={`Compare(${selected.length})`}
          disabled={selected.length === 0}
          onPress={() => navigation.navigate('Comparing', { ids: [base.id, ...selected] })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  missing: { alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 17, paddingTop: 12 },
  back: { marginRight: 14, marginTop: 4 },
  headerText: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: 23, color: colors.primary, letterSpacing: -0.2 },
  subtitle: { marginTop: 4, fontFamily: fonts.regular, fontSize: 13, lineHeight: 17, color: colors.textSoft },
  content: { paddingHorizontal: 17, paddingTop: 18, paddingBottom: 24 },
  baseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#F1FAE4',
  },
  avatar: { width: 66, height: 66, borderRadius: 10, backgroundColor: '#E6E7E5' },
  texts: { flex: 1 },
  name: { fontFamily: fonts.bold, fontSize: 18, color: colors.primary },
  role: { marginTop: 3, fontFamily: fonts.medium, fontSize: 13.5, color: colors.text },
  selectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingLeft: 11,
    paddingRight: 6,
    paddingVertical: 6,
  },
  selectedText: { fontFamily: fonts.bold, fontSize: 12, color: colors.white },
  selectedCheck: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { marginTop: 24, marginBottom: 12, fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: colors.surface,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  blocked: { opacity: 0.5 },
  pressed: { opacity: 0.75 },
  avatarRound: { width: 66, height: 66, borderRadius: 33, backgroundColor: '#E6E7E5' },
  cardName: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  cardRole: { marginTop: 3, fontFamily: fonts.semiBold, fontSize: 13.5, color: colors.textSoft },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  rating: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text },
  reviews: { fontFamily: fonts.medium },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  footer: { paddingHorizontal: 17, paddingTop: 12 },
});
