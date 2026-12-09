import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

type Ctx = {
  ids: string[];
  isFavourite: (id: string) => boolean;
  toggle: (id: string) => void;
};

const FavouritesContext = createContext<Ctx | null>(null);

// Favourite dietitians, shared by Home, All Dietitians and Favorites.
// TODO: persist / sync with the API.
export function FavouritesProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  const toggle = useCallback(
    (id: string) => setIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])),
    [],
  );

  const value = useMemo<Ctx>(
    () => ({ ids, isFavourite: id => ids.includes(id), toggle }),
    [ids, toggle],
  );

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export function useFavourites() {
  const ctx = useContext(FavouritesContext);
  if (!ctx) {
    throw new Error('useFavourites must be used inside FavouritesProvider');
  }
  return ctx;
}
