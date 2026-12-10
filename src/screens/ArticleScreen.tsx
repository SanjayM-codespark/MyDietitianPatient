import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StatusBar, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '../api/client';
import { ApiArticle, getArticle } from '../api/patient';
import RichText from '../components/RichText';
import ScreenHeader from '../components/ScreenHeader';
import { formatShortDate } from '../data/bookings';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

// One article (GET /articles/{slug}).
export default function ArticleScreen({ navigation, route }: ScreenProps<'Article'>) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [article, setArticle] = useState<ApiArticle | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getArticle(route.params.slug)
      .then(res => setArticle(res.article))
      .catch(e => setError(errorMessage(e)));
  }, [route.params.slug]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Article" onBack={() => navigation.goBack()} />
      {!article ? (
        <View style={styles.center}>
          {error ? <Text style={styles.error}>{error}</Text> : <ActivityIndicator color={colors.primary} />}
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
          {!!article.cover_url && (
            <Image
              source={{ uri: article.cover_url }}
              style={[styles.cover, { height: (width - 34) * 0.56 }]}
              resizeMode="cover"
            />
          )}
          <Text style={styles.title}>{article.title}</Text>
          <Text style={styles.date}>{formatShortDate(new Date(article.published_at))}</Text>
          {!!article.excerpt && <Text style={styles.excerpt}>{article.excerpt}</Text>}
          <View style={styles.body}>
            <RichText source={article.body ?? ''} hideTitle={article.title} />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { fontFamily: fonts.medium, fontSize: 14, color: colors.textSoft, textAlign: 'center' },
  content: { paddingHorizontal: 17, paddingTop: 8 },
  cover: { width: '100%', borderRadius: 16, backgroundColor: colors.limeTint },
  title: { marginTop: 18, fontFamily: fonts.bold, fontSize: 21, lineHeight: 27, color: colors.primary },
  date: { marginTop: 6, fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
  excerpt: {
    marginTop: 14,
    fontFamily: fonts.semiBold,
    fontSize: 14.5,
    lineHeight: 22,
    color: colors.textBody,
  },
  body: { marginTop: 14 },
});
