import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import DietitianCard from '../components/DietitianCard';
import Icon from '../components/Icon';
import { TAB_BAR_SPACE } from '../components/TabBar';
import { useFavourites } from '../context/FavouritesContext';
import { useNotifications } from '../context/NotificationsContext';
import { imageFrom, toSpecialty } from '../api/mappers';
import { ApiArticle, ApiBanner, getArticles, getHome } from '../api/patient';
import ArticleCard from '../components/ArticleCard';
import { useDietitians } from '../context/DietitiansContext';
import { useSession } from '../context/SessionContext';
import { Dietitian, Specialty } from '../data/dietitians';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

const PAD = 17;
const HEADER_GLOW_H = 330;

export default function HomeScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const firstName = user?.name.trim().split(' ')[0] || 'there';
  const { isFavourite, toggle } = useFavourites();
  const { remember } = useDietitians();
  const { unreadCount, refresh: refreshNotifications } = useNotifications();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [top, setTop] = useState<Dietitian[]>([]);
  const [banner, setBanner] = useState<ApiBanner | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [articles, setArticles] = useState<ApiArticle[]>([]);

  // refetch whenever Home comes back into view
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getHome()
        .then(home => {
          if (!active) {
            return;
          }
          setSpecialties(home.specialties.map(toSpecialty));
          setTop(remember(home.top_dietitians));
          setBanner(home.banners.find(b => !!b.image_url) ?? null);
          setLoadError(false);
        })
        .catch(() => active && setLoadError(true));
      getArticles()
        .then(res => active && setArticles(res.data.slice(0, 6)))
        .catch(() => {});
      refreshNotifications().catch(() => {});
      return () => {
        active = false;
      };
    }, [remember, refreshNotifications]),
  );

  // View All / banner → full list; specialty tile → list filtered to it
  const openDietitians = (expertise?: string) =>
    navigation.navigate('Search', { expertise, key: Date.now() });
  const openFavourites = () => navigation.navigate('Favorites');
  const openDietitian = (id: string) => navigation.navigate('DietitianDetails', { dietitianId: id });
  const book = (id: string) => navigation.navigate('BookDateTime', { dietitianId: id });

  const bannerW = width - PAD * 2;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* soft mint → lime glow behind the header, fading into the page */}
      <Svg width={width} height={HEADER_GLOW_H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="glowV" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#D6EFE4" />
            <Stop offset="0.55" stopColor="#E9F6EC" />
            <Stop offset="1" stopColor={colors.background} />
          </LinearGradient>
          <LinearGradient id="glowH" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#E2F0D2" stopOpacity={0} />
            <Stop offset="1" stopColor="#E2F0D2" stopOpacity={0.9} />
          </LinearGradient>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.background} stopOpacity={0} />
            <Stop offset="1" stopColor={colors.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={HEADER_GLOW_H} fill="url(#glowV)" />
        <Rect x={0} y={0} width={width} height={HEADER_GLOW_H * 0.7} fill="url(#glowH)" />
        <Rect x={0} y={HEADER_GLOW_H * 0.6} width={width} height={HEADER_GLOW_H * 0.4} fill="url(#fade)" />
      </Svg>

      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: insets.bottom + TAB_BAR_SPACE,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* greeting */}
        <View style={styles.header}>
          <Image source={imageFrom(user?.avatar_url)} style={styles.avatar} />
          <View style={styles.greeting}>
            <Text style={styles.hi} numberOfLines={1}>
              Hi, {firstName}!
            </Text>
            <Text style={styles.sub} numberOfLines={1}>
              Find a certified dietitian in Malaysia
            </Text>
          </View>
          <Pressable
            style={styles.favBtn}
            onPress={openFavourites}
            accessibilityRole="button"
            accessibilityLabel="Favourites"
          >
            <Icon name="heart" size={20} strokeWidth={2} color={colors.text} />
          </Pressable>
          <Pressable
            style={[styles.favBtn, styles.bellBtn]}
            onPress={() => navigation.navigate('Notifications')}
            accessibilityRole="button"
            accessibilityLabel={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          >
            <Icon name="bell" size={20} strokeWidth={2} color={colors.text} />
            {unreadCount > 0 && <View style={styles.badge} />}
          </Pressable>
        </View>

        {/* hero banner — only when /home sends one */}
        {banner?.image_url && (
          <Pressable
            style={({ pressed }) => [styles.bannerCard, pressed && styles.pressed]}
            onPress={() => openDietitians()}
            accessibilityRole="button"
            accessibilityLabel={`${banner.title}. ${banner.cta_label}`}
          >
            <Image
              source={{ uri: banner.image_url }}
              style={[styles.banner, { width: bannerW - 8, height: (bannerW - 8) * (179 / 358) }]}
              resizeMode="cover"
            />
          </Pressable>
        )}

        {/* specialties */}
        <Text style={[styles.sectionTitle, styles.sectionPad]}>Explore by specialty</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.specialties}
        >
          {specialties.map(s => (
            <Pressable
              key={s.id}
              style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
              onPress={() => openDietitians(s.expertise)}
            >
              <Icon name={s.icon} size={24} strokeWidth={1.7} color={colors.text} />
              <Text style={styles.tileLabel} numberOfLines={2}>
                {s.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* top dietitians */}
        <View style={[styles.sectionRow, styles.sectionPad]}>
          <Text style={styles.sectionTitle}>Top Dietitians in Malaysia</Text>
          <Pressable onPress={() => openDietitians()} hitSlop={10}>
            <Text style={styles.viewAll}>View All</Text>
          </Pressable>
        </View>
        <FlatList
          horizontal
          data={top}
          keyExtractor={d => d.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dietitians}
          renderItem={({ item }) => (
            <DietitianCard
              dietitian={item}
              favourite={isFavourite(item.id)}
              onToggleFavourite={() => toggle(item.id)}
              onPress={() => openDietitian(item.id)}
              onBook={() => book(item.id)}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {loadError ? 'Could not load dietitians. Check your connection.' : 'Loading dietitians…'}
            </Text>
          }
        />

        {/* health articles — only when there are some */}
        {articles.length > 0 && (
          <>
            <View style={[styles.sectionRow, styles.sectionPad]}>
              <Text style={styles.sectionTitle}>Health Articles</Text>
              <Pressable onPress={() => navigation.navigate('Articles')} hitSlop={10}>
                <Text style={styles.viewAll}>View All</Text>
              </Pressable>
            </View>
            <FlatList
              horizontal
              data={articles}
              keyExtractor={a => a.slug}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dietitians}
              renderItem={({ item }) => (
                <ArticleCard compact article={item} onPress={() => navigation.navigate('Article', { slug: item.slug })} />
              )}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    marginBottom: 16,
  },
  avatar: { width: 50, height: 50, borderRadius: 25 },
  greeting: { flex: 1, marginLeft: 12 },
  hi: { fontFamily: fonts.bold, fontSize: 24, color: colors.primary },
  sub: { marginTop: 1, fontFamily: fonts.medium, fontSize: 12.5, color: colors.textSoft },
  favBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  bellBtn: { marginLeft: 8 },
  badge: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.white,
    backgroundColor: colors.danger,
  },
  bannerCard: {
    marginHorizontal: PAD,
    padding: 4,
    borderRadius: 18,
    backgroundColor: colors.white,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  banner: { borderRadius: 14 },
  sectionPad: { paddingHorizontal: PAD },
  sectionTitle: {
    marginTop: 26,
    marginBottom: 14,
    fontFamily: fonts.bold,
    fontSize: 15.5,
    color: colors.primary,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewAll: {
    marginTop: 12,
    fontFamily: fonts.bold,
    fontSize: 11.5,
    color: colors.primary,
  },
  specialties: { paddingHorizontal: PAD, gap: 12 },
  tile: {
    width: 81,
    height: 76,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E6F3D6',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  tileLabel: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    lineHeight: 13,
    textAlign: 'center',
    color: colors.text,
  },
  dietitians: { paddingHorizontal: PAD, gap: 11, paddingBottom: 6 },
  emptyText: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted, paddingVertical: 24 },
});
