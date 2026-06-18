import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, type Profile } from '../lib/supabase';

const SAVED_CREDS_KEY = 'campusexec_saved_creds';

export interface SavedCredentials {
  email: string;
  password: string;
  role: 'student' | 'client' | 'tertiary_admin';
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  savedCredentials: SavedCredentials | null;
  signOut: () => Promise<void>;
  signOutWithOptions: (saveCredentials: boolean) => Promise<void>;
  saveCredentials: (creds: SavedCredentials) => void;
  clearSavedCredentials: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Track whether getSession() has completed so the listener doesn't
  // double-set loading or double-fetch the profile.
  const initialized = useRef(false);

  const [savedCredentials, setSavedCredentials] = useState<SavedCredentials | null>(() => {
    try {
      const raw = localStorage.getItem(SAVED_CREDS_KEY);
      return raw ? (JSON.parse(raw) as SavedCredentials) : null;
    } catch {
      return null;
    }
  });

  async function loadProfile(uid: string): Promise<Profile | null> {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .maybeSingle();
      return data ?? null;
    } catch {
      return null;
    }
  }

  async function refreshProfile() {
    if (!user) return;
    const p = await loadProfile(user.id);
    setProfile(p);
  }

  useEffect(() => {
    // 1. Subscribe FIRST so we never miss an event
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, s) => {
      // While getSession() is still resolving, ignore — it will handle initial state
      if (!initialized.current) return;

      setSession(s);
      setUser(s?.user ?? null);

      if (s?.user) {
        const p = await loadProfile(s.user.id);
        setProfile(p);
      } else {
        setProfile(null);
      }

      // Any subsequent auth event (SIGNED_IN, TOKEN_REFRESHED, SIGNED_OUT)
      // must also clear the loading spinner if it somehow got stuck
      setLoading(false);
    });

    // 2. Resolve the initial session — this is the single source of truth for boot
    supabase.auth.getSession().then(async ({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);

      if (s?.user) {
        const p = await loadProfile(s.user.id);
        setProfile(p);
      }

      // Mark initialised before releasing the loading gate so the listener
      // is now live for real events but won't retroactively re-run for boot
      initialized.current = true;
      setLoading(false);
    }).catch(() => {
      initialized.current = true;
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  function saveCredentials(creds: SavedCredentials) {
    localStorage.setItem(SAVED_CREDS_KEY, JSON.stringify(creds));
    setSavedCredentials(creds);
  }

  function clearSavedCredentials() {
    localStorage.removeItem(SAVED_CREDS_KEY);
    setSavedCredentials(null);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }

  async function signOutWithOptions(keepCredentials: boolean) {
    if (!keepCredentials) {
      clearSavedCredentials();
      // Clean only sb- prefixed auth storage items
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('sb-')) localStorage.removeItem(key);
      });
    }
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider
      value={{
        session, user, profile, loading,
        savedCredentials,
        signOut,
        signOutWithOptions,
        saveCredentials,
        clearSavedCredentials,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
