import React from 'react';
import { FlatList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DietitianListCard from '../components/DietitianListCard';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import { useFavourites } from '../context/FavouritesContext';
import { DIETITIANS } from '../data/dietitians';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

export default function FavoritesScreen({ navigation }: ScreenProps<'Favorites'>) {
  const insets = useSafeAreaInsets();
  const { ids, toggle } = useFavourites();
  // keep the order the user favourited them in
  const favourites = ids
    .map(id => DIETITIANS.find(d => d.id === id))
    .filter((d): d is (typeof DIETITIANS)[number] => !!d);

  const openDietitian = (id: string) => navigation.navigate('DietitianDetails', { dietitianId: id });
  const book = (id: string) => navigation.navigate('BookDateTime', { dietitianId: id });

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Favorites" onBack={() => navigation.goBack()} />

      <FlatList
        data={favourites}
        keyExtractor={d => d.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 24 },
          favourites.length === 0 && styles.listEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <DietitianListCard
            dietitian={item}
            favourite
            onToggleFavourite={() => toggle(item.id)}
            onPress={() => openDietitian(item.id)}
            onBook={() => book(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="heart" size={42} strokeWidth={1.5} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No favourites yet</Text>
            <Text style={styles.emptySub}>
              Tap the heart on a dietitian to save them here.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: 17, paddingTop: 12, gap: 12 },
  listEmpty: { flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyTitle: { marginTop: 14, fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  emptySub: {
    marginTop: 4,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    color: colors.textMuted,
  },
});
