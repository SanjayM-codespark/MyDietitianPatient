import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '../api/client';
import { ApiArticle, ApiSpecialty, getArticles, getSpecialties } from '../api/patient';
import ArticleCard from '../components/ArticleCard';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

// Health articles (GET /articles), filterable by specialty.
export default function ArticlesScreen({ navigation }: ScreenProps<'Articles'>) {
  const insets = useSafeAreaInsets();
  const [specialties, setSpecialties] = useState<ApiSpecialty[]>([]);
  const [specialty, setSpecialty] = useState<string | null>(null);
  const [articles, setArticles] = useState<ApiArticle[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSpecialties()
      .then(res => setSpecialties(res.data))
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setArticles(null);
    setError(null);
    try {
      setArticles((await getArticles(specialty ?? undefined)).data);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [specialty]);

  useEffect(() => {
    load();
  }, [load]);

  const chips = [{ id: null as string | null, name: 'All' }, ...specialties];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Health Articles" onBack={() => navigation.goBack()} />

      {specialties.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipBar}>
          {chips.map(c => {
            const on = c.id === specialty;
            return (
              <Pressable
                key={c.id ?? 'all'}
                onPress={() => setSpecialty(c.id)}
                style={[styles.chip, on && styles.chipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      <FlatList
        data={articles ?? []}
        keyExtractor={a => a.slug}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ArticleCard article={item} onPress={() => navigation.navigate('Article', { slug: item.slug })} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            {articles == null && !error ? (
              <ActivityIndicator color={colors.primary} />
            ) : error ? (
              <>
                <Text style={styles.emptyTitle}>Could not load articles</Text>
                <Text style={styles.emptySub}>{error}</Text>
                <Pressable onPress={load} hitSlop={8}>
                  <Text style={styles.retry}>Try again</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Icon name="document" size={40} strokeWidth={1.5} color={colors.textMuted} />
                <Text style={styles.emptyTitle}>No articles yet</Text>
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
  chipBar: { flexGrow: 0 },
  chips: { paddingHorizontal: 17, paddingTop: 4, paddingBottom: 12, gap: 8, alignItems: 'center' },
  chip: {
    height: 38,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D6EEAE',
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.text },
  chipTextOn: { color: colors.white },
  list: { paddingHorizontal: 17, gap: 14 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { marginTop: 14, fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
  emptySub: { marginTop: 4, fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  retry: { marginTop: 14, fontFamily: fonts.bold, fontSize: 13, color: colors.primary },
});
