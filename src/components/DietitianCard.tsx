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

/** Vertical card used in the "Top Dietitians" carousel on Home. */
export default function DietitianCard({
  dietitian: d,
  favourite,
  onToggleFavourite,
  onPress,
  onBook,
}: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.photoWrap}>
        <Image source={d.photo} style={styles.photo} resizeMode="cover" />
        <Pressable
          style={styles.heart}
          onPress={onToggleFavourite}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={favourite ? 'Remove from favourites' : 'Add to favourites'}
        >
          <Icon
            name={favourite ? 'heartFilled' : 'heart'}
            size={12}
            strokeWidth={2.2}
            color={favourite ? colors.danger : colors.text}
          />
        </Pressable>
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {d.name}
      </Text>
      <Text style={styles.role} numberOfLines={1}>
        {d.role}
      </Text>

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

      <View style={styles.tags}>
        {d.tags.map(t => (
          <View key={t} style={styles.tag}>
            <Text style={styles.tagText}>{t}</Text>
          </View>
        ))}
      </View>

      <Pressable
        style={({ pressed }) => [styles.book, pressed && styles.bookPressed]}
        onPress={onBook}
      >
        <Text style={styles.bookText}>Book Now/RM {d.price}</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 162,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 11,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  photoWrap: {
    height: 86,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#DFE1DF',
  },
  photo: { width: '100%', height: '100%' },
  heart: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    marginTop: 9,
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.text,
  },
  role: {
    marginTop: 1,
    fontFamily: fonts.semiBold,
    fontSize: 11.5,
    color: colors.textSoft,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  meta: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.textSoft },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 7 },
  tag: {
    backgroundColor: colors.limeTint,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  tagText: { fontFamily: fonts.semiBold, fontSize: 9, color: colors.text },
  book: {
    marginTop: 10,
    height: 30,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookPressed: { opacity: 0.85 },
  bookText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.white },
});
