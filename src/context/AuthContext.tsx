import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Site, SiteMember, SiteRole } from '@/types/database';

const ACTIVE_SITE_KEY = 'cms_active_site_id';

type SitesStatus = 'loading' | 'ready' | 'error';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  sitesStatus: SitesStatus;
  sites: Site[];
  activeSite: Site | null;
  activeRole: SiteRole | null;
  setActiveSiteId: (siteId: string) => void;
  refreshSites: (preferredSiteId?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sites, setSites] = useState<Site[]>([]);
  const [memberships, setMemberships] = useState<SiteMember[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [sitesError, setSitesError] = useState(false);
  const [activeSiteId, setActiveSiteIdState] = useState<string | null>(null);

  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  const loadSites = useCallback(async (uid: string, preferredSiteId?: string) => {
    const [membersResult, sitesResult] = await Promise.all([
      supabase.from('site_members').select('*').eq('user_id', uid),
      supabase.from('sites').select('*').order('created_at', { ascending: true }),
    ]);
    if (membersResult.error) throw membersResult.error;
    if (sitesResult.error) throw sitesResult.error;

    const memberRows = (membersResult.data ?? []) as SiteMember[];
    const memberSiteIds = new Set(memberRows.map((m) => m.site_id));
    const userSites = ((sitesResult.data ?? []) as Site[]).filter((s) => memberSiteIds.has(s.id));

    const stored = localStorage.getItem(ACTIVE_SITE_KEY);
    const nextId =
      [preferredSiteId, stored].find((id) => id && userSites.some((s) => s.id === id)) ??
      userSites[0]?.id ??
      null;

    if (nextId) localStorage.setItem(ACTIVE_SITE_KEY, nextId);
    else localStorage.removeItem(ACTIVE_SITE_KEY);

    setMemberships(memberRows);
    setSites(userSites);
    setActiveSiteIdState(nextId);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setAuthReady(true);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) {
      setSites([]);
      setMemberships([]);
      setActiveSiteIdState(null);
      setLoadedFor(null);
      setSitesError(false);
      return;
    }

    let cancelled = false;
    setSitesError(false);
    loadSites(userId)
      .then(() => {
        if (!cancelled) setLoadedFor(userId);
      })
      .catch(() => {
        if (!cancelled) setSitesError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, loadSites]);

  const sitesStatus: SitesStatus = !userId
    ? 'ready'
    : sitesError
      ? 'error'
      : loadedFor === userId
        ? 'ready'
        : 'loading';

  const refreshSites = useCallback(
    async (preferredSiteId?: string) => {
      if (!userId) return;
      await loadSites(userId, preferredSiteId);
    },
    [userId, loadSites]
  );

  const setActiveSiteId = useCallback((siteId: string) => {
    localStorage.setItem(ACTIVE_SITE_KEY, siteId);
    setActiveSiteIdState(siteId);
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    localStorage.removeItem(ACTIVE_SITE_KEY);
  }, []);

  const activeSite = sites.find((s) => s.id === activeSiteId) ?? null;
  const activeRole = memberships.find((m) => m.site_id === activeSiteId)?.role ?? null;

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        sitesStatus,
        sites,
        activeSite,
        activeRole,
        setActiveSiteId,
        refreshSites,
        signOut,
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
