import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ApiReview, getDietitianReviews } from '../api/patient';
import Icon from '../components/Icon';
import ReviewItem from '../components/ReviewItem';
import PrimaryButton from '../components/PrimaryButton';
import { useFavourites } from '../context/FavouritesContext';
import { useDietitian } from '../context/DietitiansContext';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

const HERO_RATIO = 540 / 694; // cropped hero artwork
const PREVIEW_REVIEWS = 3;

export default function DietitianDetailsScreen({ navigation, route }: ScreenProps<'DietitianDetails'>) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { isFavourite, toggle } = useFavourites();
  const { dietitian: d, loading, error } = useDietitian(route.params.dietitianId);
  const [reviews, setReviews] = useState<ApiReview[] | null>(null);
  const [reviewTotal, setReviewTotal] = useState(0);

  // the newest few reviews; "See all" opens the full list
  useEffect(() => {
    getDietitianReviews(route.params.dietitianId, 1)
      .then(res => {
        setReviews(res.data.slice(0, PREVIEW_REVIEWS));
        setReviewTotal(res.meta.total);
      })
      .catch(() => setReviews([]));
  }, [route.params.dietitianId]);

  if (!d) {
    return (
      <View style={[styles.root, styles.missing]}>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Text style={styles.missingText}>{error ?? 'This dietitian is no longer available.'}</Text>
        )}
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Text style={styles.missingLink}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const fav = isFavourite(d.id);
  const imgH = width * HERO_RATIO;
  const heroH = insets.top + imgH;

  const compare = () => navigation.navigate('CompareDietitians', { dietitianId: d.id });

  const stats = [
    { value: d.consultations, label: 'Consultation' },
    { value: `${d.years} Years`, label: 'Experience' },
    { value: `${d.rating}`, label: `(${d.reviews} reviews)`, star: true },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* hero */}
        <View style={[styles.hero, { height: heroH }]}>
          <Svg width={width} height={heroH} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="heroBg" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#FAFCFE" />
                <Stop offset="1" stopColor="#EDF0EB" />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={width} height={heroH} fill="url(#heroBg)" />
          </Svg>
          {d.hero ? (
            <Image source={d.hero} style={[styles.heroImg, { width, height: imgH }]} resizeMode="cover" />
          ) : (
            <View style={[styles.heroFallback, { width, height: imgH }]}>
              <Image source={d.portrait} style={styles.heroPortrait} resizeMode="contain" />
            </View>
          )}
        </View>

        {/* info */}
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <View style={styles.titleText}>
              <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                {d.name}
              </Text>
              <Text style={styles.role}>{d.role}</Text>
            </View>
            <View style={styles.price}>
              <Text style={styles.priceValue}>
                RM {d.price}/<Text style={styles.priceUnit}>Session</Text>
              </Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.metaRow}>
            <Icon name="star" size={14} color={colors.star} />
            <Text style={styles.meta}>
              {d.rating} ({d.reviews} reviews)
            </Text>
            <Icon name="briefcase" size={14} strokeWidth={1.9} color={colors.text} />
            <Text style={styles.meta}>{d.years} yrs experience</Text>
          </View>
          <View style={styles.metaRow}>
            <Icon name="location" size={16} strokeWidth={1.9} color={colors.text} />
            <Text style={[styles.meta, styles.location]}>{d.location}</Text>
          </View>
          <View style={styles.tags}>
            {d.specialties.map(t => (
              <View key={t} style={styles.tag}>
                <Text style={styles.tagText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* stats */}
        <View style={[styles.card, styles.stats]}>
          {stats.map((s, i) => (
            <React.Fragment key={s.label}>
              <View style={styles.stat}>
                <View style={styles.statValueRow}>
                  {s.star && <Icon name="star" size={13} color={colors.star} />}
                  <Text style={styles.statValue}>{s.value}</Text>
                </View>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
              {i < stats.length - 1 && <View style={styles.statDivider} />}
            </React.Fragment>
          ))}
          <View style={[styles.stat, styles.statHighlight]}>
            <Text style={styles.statValue}>{d.cancellationRate}%</Text>
            <Text style={styles.statLabel}>Cancellation{'\n'}Rate</Text>
          </View>
        </View>

        {/* about */}
        <View style={styles.card}>
          <Text style={styles.aboutTitle}>About Dietitian</Text>
          <View style={styles.cardDivider} />
          <Text style={styles.about}>{d.about}</Text>
        </View>

        {/* reviews */}
        <View style={styles.card}>
          <View style={styles.reviewsHead}>
            <Text style={styles.aboutTitle}>
              Patient Reviews{reviewTotal > 0 ? ` (${reviewTotal})` : ''}
            </Text>
            {reviewTotal > 0 && (
              <Pressable
                onPress={() => navigation.navigate('Reviews', { dietitianId: d.id })}
                hitSlop={10}
                accessibilityRole="button"
              >
                <Text style={styles.seeAll}>See all</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.cardDivider} />
          {reviews == null ? (
            <ActivityIndicator color={colors.primary} />
          ) : reviews.length === 0 ? (
            <Text style={styles.about}>No reviews yet.</Text>
          ) : (
            reviews.map((r, i) => <ReviewItem key={r.id} review={r} last={i === reviews.length - 1} />)
          )}
        </View>
      </ScrollView>

      {/* floating back + favourite */}
      <Pressable
        onPress={() => navigation.goBack()}
        hitSlop={12}
        style={[styles.back, { top: insets.top + 10 }]}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <Icon name="arrowLeft" size={26} strokeWidth={2.3} color={colors.text} />
      </Pressable>
      <Pressable
        onPress={() => toggle(d.id)}
        hitSlop={8}
        style={[styles.favBtn, { top: insets.top + 6 }]}
        accessibilityRole="button"
        accessibilityLabel={fav ? 'Remove from favourites' : 'Add to favourites'}
      >
        <Icon
          name={fav ? 'heartFilled' : 'heart'}
          size={19}
          strokeWidth={2}
          color={fav ? colors.danger : colors.text}
        />
      </Pressable>

      {/* actions */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          style={({ pressed }) => [styles.compare, pressed && styles.pressed]}
          onPress={compare}
          accessibilityRole="button"
        >
          <Text style={styles.compareText}>Compare</Text>
        </Pressable>
        <PrimaryButton
          title="Book Appointment"
          onPress={() => navigation.navigate('BookDateTime', { dietitianId: d.id })}
          style={styles.book}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  missing: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  missingText: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.text },
  missingLink: { marginTop: 12, fontFamily: fonts.bold, fontSize: 14, color: colors.primary },
  hero: {
    overflow: 'hidden',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    justifyContent: 'flex-end',
  },
  heroImg: {},
  heroFallback: { backgroundColor: '#EAF4DE', alignItems: 'center', justifyContent: 'flex-end' },
  heroPortrait: { width: '62%', height: '96%' },
  back: { position: 'absolute', left: 17 },
  favBtn: {
    position: 'absolute',
    right: 17,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    marginHorizontal: 17,
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleText: { flex: 1 },
  name: { fontFamily: fonts.bold, fontSize: 22, color: colors.primary },
  role: { marginTop: 2, fontFamily: fonts.semiBold, fontSize: 13.5, color: colors.textSoft },
  price: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CDEB9D',
    backgroundColor: '#F4FBE9',
    justifyContent: 'center',
  },
  priceValue: { fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  priceUnit: { fontFamily: fonts.regular, fontSize: 12.5 },
  cardDivider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },
  meta: { fontFamily: fonts.medium, fontSize: 13.5, color: colors.text, marginRight: 8 },
  location: { fontFamily: fonts.semiBold },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  tag: {
    backgroundColor: colors.limeTint,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  tagText: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.text },
  stats: { flexDirection: 'row', alignItems: 'stretch', paddingHorizontal: 8, paddingVertical: 10 },
  stat: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  statValueRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statValue: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  statLabel: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 10.5,
    lineHeight: 13,
    textAlign: 'center',
    color: colors.textSoft,
  },
  statDivider: { width: 1, backgroundColor: colors.border, marginVertical: 6 },
  statHighlight: { backgroundColor: colors.limeTint, borderRadius: 10, marginLeft: 6 },
  reviewsHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seeAll: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.primary },
  aboutTitle: { fontFamily: fonts.bold, fontSize: 14.5, color: colors.text },
  about: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 19, color: colors.textSoft },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 17,
    paddingTop: 12,
    backgroundColor: colors.background,
  },
  compare: {
    flex: 0.8,
    height: 56,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  compareText: { fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  book: { flex: 1.3 },
});
