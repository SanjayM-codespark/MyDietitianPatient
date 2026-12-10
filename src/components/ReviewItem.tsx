import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ApiReview } from '../api/patient';
import { formatShortDate } from '../data/bookings';
import { colors, fonts } from '../theme';
import Icon from './Icon';

/** Five stars, filled up to `rating`. */
export function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <View style={styles.stars} accessibilityLabel={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(n => (
        <Icon key={n} name="star" size={size} color={n <= Math.round(rating) ? colors.star : '#DADDDF'} />
      ))}
    </View>
  );
}

/** One patient review — initial, name, stars, date and comment. */
export default function ReviewItem({ review, last }: { review: ApiReview; last?: boolean }) {
  return (
    <View style={[styles.item, !last && styles.divider]}>
      <View style={styles.head}>
        <View style={styles.initial}>
          <Text style={styles.initialText}>{review.patient_name.trim().charAt(0).toUpperCase() || '?'}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.name} numberOfLines={1}>
            {review.patient_name}
          </Text>
          <Stars rating={review.rating} />
        </View>
        <Text style={styles.date}>{formatShortDate(new Date(review.created_at))}</Text>
      </View>
      {!!review.comment && <Text style={styles.comment}>{review.comment}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stars: { flexDirection: 'row', gap: 2, marginTop: 3 },
  item: { paddingVertical: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  initial: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.limeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialText: { fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
  name: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  date: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.textMuted },
  comment: { marginTop: 10, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textBody },
});
