import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '../api/client';
import { ApiReview, getDietitianReviews } from '../api/patient';
import Icon from '../components/Icon';
import ReviewItem, { Stars } from '../components/ReviewItem';
import ScreenHeader from '../components/ScreenHeader';
import { useDietitians } from '../context/DietitiansContext';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

// Every review for a dietitian (GET /dietitians/{id}/reviews), a page at a time.
export default function ReviewsScreen({ navigation, route }: ScreenProps<'Reviews'>) {
  const insets = useSafeAreaInsets();
  const { dietitianId } = route.params;
  const d = useDietitians().getDietitian(dietitianId);
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (next: number) => {
      setLoading(true);
      setError(null);
      try {
        const res = await getDietitianReviews(dietitianId, next);
        setReviews(prev => (next === 1 ? res.data : [...prev, ...res.data.filter(r => !prev.some(p => p.id === r.id))]));
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
        setTotal(res.meta.total);
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setLoading(false);
      }
    },
    [dietitianId],
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const loadMore = () => {
    if (!loading && !error && page < lastPage) {
      load(page + 1);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Reviews" onBack={() => navigation.goBack()} />

      <FlatList
        data={reviews}
        keyExtractor={r => r.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          d ? (
            <View style={styles.summary}>
              <Text style={styles.rating}>{d.rating.toFixed(1)}</Text>
              <View style={styles.flex}>
                <Stars rating={d.rating} size={16} />
                <Text style={styles.count}>
                  {total ?? d.reviews} {(total ?? d.reviews) === 1 ? 'review' : 'reviews'} for {d.name}
                </Text>
              </View>
            </View>
          ) : null
        }
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.card,
              index === 0 && styles.cardFirst,
              index === reviews.length - 1 && styles.cardLast,
            ]}
          >
            <ReviewItem review={item} last={index === reviews.length - 1} />
          </View>
        )}
        ListFooterComponent={
          loading && reviews.length > 0 ? <ActivityIndicator style={styles.more} color={colors.primary} /> : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            {loading ? (
              <ActivityIndicator color={colors.primary} />
            ) : error ? (
              <>
                <Text style={styles.emptyTitle}>Could not load reviews</Text>
                <Text style={styles.emptySub}>{error}</Text>
                <Pressable onPress={() => load(1)} hitSlop={8}>
                  <Text style={styles.retry}>Try again</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Icon name="star" size={40} color={colors.textMuted} />
                <Text style={styles.emptyTitle}>No reviews yet</Text>
              </>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  list: { paddingHorizontal: 17, paddingTop: 8 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    marginBottom: 14,
    borderRadius: 16,
    backgroundColor: colors.limeTint,
  },
  rating: { fontFamily: fonts.bold, fontSize: 34, color: colors.primary },
  count: { marginTop: 4, fontFamily: fonts.medium, fontSize: 12.5, color: colors.textSoft },
  card: { backgroundColor: colors.surface, paddingHorizontal: 14 },
  cardFirst: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  cardLast: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  more: { marginVertical: 16 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { marginTop: 14, fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
  emptySub: { marginTop: 4, fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  retry: { marginTop: 14, fontFamily: fonts.bold, fontSize: 13, color: colors.primary },
});
