import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { errorMessage } from '../api/client';
import { addFavourite, listFavourites, removeFavourite } from '../api/patient';
import { appAlert } from '../components/AppAlert';
import { useDietitians } from './DietitiansContext';
import { useSignedInUserId } from './SessionContext';

type Ctx = {
  /** newest favourite first */
  ids: string[];
  loading: boolean;
  isFavourite: (id: string) => boolean;
  toggle: (id: string) => void;
  refresh: () => Promise<void>;
};

const FavouritesContext = createContext<Ctx | null>(null);

// Favourite dietitians, shared by Home, All Dietitians and Favorites.
// The heart flips straight away; it flips back if the API call fails.
export function FavouritesProvider({ children }: { children: React.ReactNode }) {
  const userId = useSignedInUserId();
  const { remember } = useDietitians();
  const [ids, setIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const idsRef = useRef(ids);
  idsRef.current = ids;

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await listFavourites();
      setIds(remember(data).map(d => d.id));
    } catch {
      // keep what we have
    } finally {
      setLoading(false);
    }
  }, [remember]);

  useEffect(() => {
    if (userId) {
      refresh();
    } else {
      setIds([]);
    }
  }, [userId, refresh]);

  const toggle = useCallback((id: string) => {
    const wasFav = idsRef.current.includes(id);
    const flip = (fav: boolean) => setIds(prev => (fav ? [id, ...prev.filter(x => x !== id)] : prev.filter(x => x !== id)));
    flip(!wasFav);
    (wasFav ? removeFavourite(id) : addFavourite(id)).catch(e => {
      flip(wasFav);
      appAlert('Could not update favourites', errorMessage(e), undefined, { tone: 'warning' });
    });
  }, []);

  const value = useMemo<Ctx>(
    () => ({ ids, loading, isFavourite: id => ids.includes(id), toggle, refresh }),
    [ids, loading, toggle, refresh],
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
