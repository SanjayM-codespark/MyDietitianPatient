import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Dietitian } from '../data/dietitians';
import { colors, fonts } from '../theme';
import Icon from './Icon';

type Props = {
  dietitian: Dietitian;
  favourite: boolean;
  onToggleFavourite: () => void;
  onPress: () => void;
  onBook: () => void;
};

/** Horizontal card used on All Dietitians and Favorites. */
export default function DietitianListCard({
  dietitian: d,
  favourite,
  onToggleFavourite,
  onPress,
  onBook,
}: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Image source={d.portrait} style={styles.photo} resizeMode="cover" />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={styles.titles}>
            <Text style={styles.name} numberOfLines={1}>
              {d.name}
            </Text>
            <Text style={styles.role} numberOfLines={1}>
              {d.role}
            </Text>
          </View>
          <Pressable
            onPress={onToggleFavourite}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={favourite ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Icon
              name={favourite ? 'heartFilled' : 'heart'}
              size={19}
              strokeWidth={1.9}
              color={favourite ? colors.danger : colors.text}
            />
          </Pressable>
        </View>

        <View style={styles.metaRow}>
          <Icon name="briefcase" size={12} strokeWidth={2} color={colors.textSoft} />
          <Text style={styles.meta}>{d.years} yrs experience</Text>
        </View>
        <View style={styles.metaRow}>
          <Icon name="star" size={12} color={colors.star} />
          <Text style={styles.meta}>
            {d.rating} ({d.reviews} reviews)
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.tags}>
            {d.tags.map(t => (
              <View key={t} style={styles.tag}>
                <Text style={styles.tagText}>{t}</Text>
              </View>
            ))}
          </View>
          <Pressable
            style={({ pressed }) => [styles.book, pressed && styles.pressed]}
            onPress={onBook}
          >
            <Text style={styles.bookText}>Book Now/RM {d.price}</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 11,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  photo: {
    width: 82,
    height: 126,
    borderRadius: 9,
    backgroundColor: '#E6E7E5',
  },
  body: { flex: 1, marginLeft: 9 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start' },
  titles: { flex: 1, marginRight: 8 },
  name: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  role: { marginTop: 1, fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.textSoft },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  meta: { fontFamily: fonts.medium, fontSize: 11, color: colors.textSoft },
  bottomRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  tags: { gap: 5, alignItems: 'flex-start', flexShrink: 1, marginRight: 6 },
  tag: {
    backgroundColor: colors.limeTint,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: { fontFamily: fonts.semiBold, fontSize: 9.5, color: colors.text },
  book: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  bookText: { fontFamily: fonts.bold, fontSize: 12, color: colors.white },
});
