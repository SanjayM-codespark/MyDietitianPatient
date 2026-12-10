import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DietitianListCard from '../components/DietitianListCard';
import FilterSheet from '../components/FilterSheet';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import { TAB_BAR_SPACE } from '../components/TabBar';
import { errorMessage } from '../api/client';
import { listDietitians } from '../api/patient';
import { useDietitians } from '../context/DietitiansContext';
import { useFavourites } from '../context/FavouritesContext';
import {
  activeFilterCount,
  DEFAULT_FILTERS,
  Dietitian,
  Filters,
  PRICE_MAX,
} from '../data/dietitians';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';

const PER_PAGE = 20;
const SEARCH_DEBOUNCE_MS = 350;

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Search'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function AllDietitiansScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { isFavourite, toggle } = useFavourites();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);

  // Home's specialty tiles / "View All" open this tab with a preset filter.
  const preset = route.params?.expertise;
  const presetKey = route.params?.key;
  useEffect(() => {
    if (presetKey == null) {
      return;
    }
    setFilters({ ...DEFAULT_FILTERS, expertise: preset ? [preset] : [] });
    setQuery('');
  }, [preset, presetKey]);

  // search + filters run on the server (GET /dietitians), a page at a time
  const { remember } = useDietitians();
  const [results, setResults] = useState<Dietitian[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const load = useCallback(
    async (nextPage: number) => {
      const id = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        const res = await listDietitians({
          search: query.trim() || undefined,
          expertise: filters.expertise.length ? filters.expertise : undefined,
          gender: filters.gender !== 'any' ? filters.gender : undefined,
          price_max:
            filters.maxPrice < PRICE_MAX ? filters.maxPrice : undefined,
          experience:
            filters.experience !== 'any' ? filters.experience : undefined,
          sort: 'recommended',
          page: nextPage,
          per_page: PER_PAGE,
        });
        if (id !== requestId.current) {
          return; // a newer search replaced this one
        }
        const list = remember(res.data);
        setResults(prev =>
          nextPage === 1
            ? list
            : [...prev, ...list.filter(d => !prev.some(p => p.id === d.id))],
        );
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
      } catch (e) {
        if (id === requestId.current) {
          setError(errorMessage(e));
        }
      } finally {
        if (id === requestId.current) {
          setLoading(false);
        }
      }
    },
    [query, filters, remember],
  );

  // debounce typing; filters apply at once
  useEffect(() => {
    const t = setTimeout(() => load(1), query ? SEARCH_DEBOUNCE_MS : 0);
    return () => clearTimeout(t);
  }, [load, query]);

  const loadMore = () => {
    if (!loading && !error && page < lastPage) {
      load(page + 1);
    }
  };

  const openDietitian = (id: string) =>
    navigation.navigate('DietitianDetails', { dietitianId: id });
  const book = (id: string) =>
    navigation.navigate('BookDateTime', { dietitianId: id });

  const filterCount = activeFilterCount(filters);
  const filtersOn = filterCount > 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      <ScreenHeader
        title="All Dietitians"
        onBack={() => navigation.navigate('Home')}
        right={
          <Pressable
            onPress={() => setFilterOpen(true)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={
              filtersOn ? `Filters, ${filterCount} active` : 'Filters'
            }
          >
            <Icon
              name="filter"
              size={22}
              strokeWidth={1.8}
              color={colors.text}
            />
            {filtersOn && <View style={styles.dot} />}
          </Pressable>
        }
      />

      <View style={styles.search}>
        <Icon name="search" size={20} strokeWidth={1.9} color={colors.text} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name, condition or goal…"
          placeholderTextColor={colors.placeholder}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        {query.length > 0 && (
          <Pressable
            onPress={() => setQuery('')}
            hitSlop={10}
            accessibilityLabel="Clear search"
          >
            <Icon
              name="close"
              size={14}
              strokeWidth={2.4}
              color={colors.textMuted}
            />
          </Pressable>
        )}
      </View>

      <FlatList
        data={results}
        keyExtractor={d => d.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + TAB_BAR_SPACE },
          results.length === 0 && styles.listEmpty,
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          loading && results.length > 0 ? (
            <ActivityIndicator style={styles.more} color={colors.primary} />
          ) : null
        }
        renderItem={({ item }) => (
          <DietitianListCard
            dietitian={item}
            favourite={isFavourite(item.id)}
            onToggleFavourite={() => toggle(item.id)}
            onPress={() => openDietitian(item.id)}
            onBook={() => book(item.id)}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.empty}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : error ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Could not load dietitians</Text>
              <Text style={styles.emptySub}>{error}</Text>
              <Pressable onPress={() => load(1)} hitSlop={8}>
                <Text style={styles.emptyReset}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.empty}>
              <Icon
                name="search"
                size={40}
                strokeWidth={1.5}
                color={colors.textMuted}
              />
              <Text style={styles.emptyTitle}>No dietitians found</Text>
              <Text style={styles.emptySub}>
                Try a different name, condition or goal.
              </Text>
              {(filtersOn || query.length > 0) && (
                <Pressable
                  onPress={() => {
                    setQuery('');
                    setFilters(DEFAULT_FILTERS);
                  }}
                  hitSlop={8}
                >
                  <Text style={styles.emptyReset}>Clear search & filters</Text>
                </Pressable>
              )}
            </View>
          )
        }
      />

      <FilterSheet
        visible={filterOpen}
        filters={filters}
        onClose={() => setFilterOpen(false)}
        onApply={next => {
          setFilters(next);
          setFilterOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  dot: {
    position: 'absolute',
    top: -2,
    right: -3,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.lime,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  search: {
    height: 54,
    marginHorizontal: 17,
    marginTop: 6,
    marginBottom: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontFamily: fonts.medium,
    fontSize: 13.5,
    color: colors.text,
    paddingVertical: 0,
  },
  list: { paddingHorizontal: 17, gap: 12 },
  listEmpty: { flexGrow: 1 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    marginTop: 14,
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.primary,
  },
  emptySub: {
    marginTop: 4,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  more: { marginVertical: 16 },
  emptyReset: {
    marginTop: 14,
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.primary,
  },
});
