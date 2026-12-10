import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isApiError, loadToken, setToken, setUnauthorizedHandler } from '../api/client';
import { profileFromUser } from '../api/mappers';
import { ApiUser, getMe, logout, updateMe, UpdateMeBody } from '../api/patient';
import { useOnboarding } from './OnboardingContext';

export type SessionStatus = 'loading' | 'signedOut' | 'signedIn';

type Ctx = {
  status: SessionStatus;
  user: ApiUser | null;
  /** after Verify OTP */
  signIn: (token: string, user: ApiUser) => Promise<void>;
  /** clears the token (and tells the API unless the token is already invalid) */
  signOut: (opts?: { callApi?: boolean }) => Promise<void>;
  refreshUser: () => Promise<ApiUser | null>;
  /** PUT /me — used by every onboarding step */
  saveProfile: (body: UpdateMeBody) => Promise<ApiUser>;
  /** keep the cached user in sync after another call returns a fresh one */
  setUser: (user: ApiUser) => void;
};

const USER_KEY = 'auth.user';

const SessionContext = createContext<Ctx | null>(null);

export function SessionProvider({
  children,
  onSignedOut,
}: {
  children: React.ReactNode;
  /** e.g. reset navigation to Welcome when the token expires */
  onSignedOut?: () => void;
}) {
  const { update: updateForm, reset: resetForm } = useOnboarding();
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [user, setUserState] = useState<ApiUser | null>(null);

  const setUser = useCallback((u: ApiUser) => {
    setUserState(u);
    AsyncStorage.setItem(USER_KEY, JSON.stringify(u)).catch(() => {});
  }, []);

  // prefill the onboarding form at login / launch only — refilling it after each
  // step's save would wipe answers the server hasn't received yet (e.g. height
  // and weight, typed on Basic Details but saved with About You)
  const loadUser = useCallback(
    (u: ApiUser) => {
      setUser(u);
      updateForm(profileFromUser(u));
    },
    [setUser, updateForm],
  );

  const clear = useCallback(async () => {
    await setToken(null);
    AsyncStorage.removeItem(USER_KEY).catch(() => {});
    setUserState(null);
    resetForm();
    setStatus('signedOut');
  }, [resetForm]);

  // restore the saved session on launch
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await loadToken();
      if (!token) {
        !cancelled && setStatus('signedOut');
        return;
      }
      // show the cached user straight away; refresh it in the background
      try {
        const cached = await AsyncStorage.getItem(USER_KEY);
        if (cached && !cancelled) {
          loadUser(JSON.parse(cached));
          setStatus('signedIn');
        }
      } catch {}
      try {
        const { user: fresh } = await getMe();
        if (!cancelled) {
          loadUser(fresh);
          setStatus('signedIn');
        }
      } catch (e) {
        if (cancelled) {
          return;
        }
        if (isApiError(e) && e.status === 401) {
          await clear();
        } else {
          // offline: keep going with the cached user if there is one
          setStatus(s => (s === 'loading' ? 'signedIn' : s));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // token rejected mid-session → back to Welcome
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clear().then(() => onSignedOut?.());
    });
    return () => setUnauthorizedHandler(null);
  }, [clear, onSignedOut]);

  const signIn = useCallback(
    async (token: string, u: ApiUser) => {
      await setToken(token);
      loadUser(u);
      setStatus('signedIn');
    },
    [loadUser],
  );

  const signOut = useCallback(
    async ({ callApi = true } = {}) => {
      if (callApi) {
        try {
          await logout();
        } catch {
          // signing out locally is what matters
        }
      }
      await clear();
    },
    [clear],
  );

  const refreshUser = useCallback(async () => {
    try {
      const { user: fresh } = await getMe();
      setUser(fresh);
      return fresh;
    } catch {
      return null;
    }
  }, [setUser]);

  const saveProfile = useCallback(
    async (body: UpdateMeBody) => {
      const { user: fresh } = await updateMe(body);
      setUser(fresh);
      return fresh;
    },
    [setUser],
  );

  const value = useMemo<Ctx>(
    () => ({ status, user, signIn, signOut, refreshUser, saveProfile, setUser }),
    [status, user, signIn, signOut, refreshUser, saveProfile, setUser],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return ctx;
}

/** id of the signed-in user, or null — data providers reload when it changes */
export function useSignedInUserId() {
  const { status, user } = useSession();
  return status === 'signedIn' && user ? user.id : null;
}
