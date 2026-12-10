import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { ApiArticle } from '../api/patient';
import { formatShortDate } from '../data/bookings';
import { colors, fonts } from '../theme';
import Icon from './Icon';

type Props = {
  article: ApiArticle;
  onPress: () => void;
  /** fixed-width card for the Home carousel */
  compact?: boolean;
};

/** Cover, title, excerpt and date of a health article. */
export default function ArticleCard({ article: a, onPress, compact }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, compact && styles.compact, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={a.title}
    >
      {a.cover_url ? (
        <Image source={{ uri: a.cover_url }} style={[styles.cover, compact && styles.coverCompact]} resizeMode="cover" />
      ) : (
        <View style={[styles.cover, compact && styles.coverCompact, styles.coverEmpty]}>
          <Icon name="document" size={32} strokeWidth={1.5} color={colors.primary} />
        </View>
      )}
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={2}>
          {a.title}
        </Text>
        {!!a.excerpt && (
          <Text style={styles.excerpt} numberOfLines={compact ? 2 : 3}>
            {a.excerpt}
          </Text>
        )}
        <Text style={styles.date}>{formatShortDate(new Date(a.published_at))}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  compact: { width: 250 },
  pressed: { opacity: 0.9 },
  cover: { width: '100%', height: 170, backgroundColor: colors.limeTint },
  coverCompact: { height: 130 },
  // no cover picture — a slim tinted band instead of a big empty box
  coverEmpty: { height: 64, alignItems: 'center', justifyContent: 'center' },
  text: { padding: 12 },
  title: { fontFamily: fonts.bold, fontSize: 14.5, lineHeight: 19, color: colors.text },
  excerpt: { marginTop: 5, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18, color: colors.textSoft },
  date: { marginTop: 8, fontFamily: fonts.medium, fontSize: 11.5, color: colors.textMuted },
});
