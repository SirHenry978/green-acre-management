import React, { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { User, UserRole, branches, Branch } from '@/data/dummyData';
import { loginWithPassword, fetchMe } from '@/lib/api';
import { supabase } from '@/lib/backend';
import { hydrateAppData, clearAppData } from '@/data/liveData';
import { useQueryClient } from '@tanstack/react-query';
import { resolveAccount } from '@/lib/cloudAccount';

interface AuthContextType {
  user: User | null;
  branch: Branch | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isReady: boolean;
  accessPending: boolean;
  authError: string;
  hasPermission: (permission: string) => boolean;
  switchBranch: (branchId: string) => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
const rolePermissions: Record<UserRole, string[]> = {
  super_admin: ['dashboard', 'branches', 'users', 'inventory', 'livestock', 'finance', 'attendance', 'suppliers', 'customers', 'assets', 'reports', 'settings', 'hr', 'requisitions', 'farm-advice', 'farm-calendar', 'accommodation', 'canteen', 'farm-projects'],
  branch_manager: ['dashboard', 'users', 'inventory', 'livestock', 'finance', 'attendance', 'suppliers', 'customers', 'assets', 'reports', 'hr', 'requisitions', 'farm-advice', 'farm-calendar', 'accommodation', 'canteen', 'farm-projects'],
  field_staff: ['dashboard', 'attendance', 'livestock', 'activities', 'requisitions'],
  accountant: ['dashboard', 'finance', 'reports', 'suppliers', 'customers', 'requisitions'],
  inventory_staff: ['dashboard', 'inventory', 'livestock', 'suppliers', 'assets', 'requisitions'],
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [isReady, setReady] = useState(false);
  const [accessPending, setAccessPending] = useState(false);
  const [authError, setAuthError] = useState('');
  const cache = useQueryClient();
  const generation = useRef(0);
  const currentId = useRef<string>();

  const loadAccount = async () => {
    const version = ++generation.current;
    setReady(false);
    try {
      const me = await fetchMe();
      const account = resolveAccount(me);
      if (version !== generation.current) return;
      if (currentId.current !== me.id) { clearAppData(); cache.clear(); }
      currentId.current = me.id;
      if (!account) {
        setUser(null); setBranch(null); setAccessPending(true); setReady(true);
        return;
      }
      await hydrateAppData();
      if (version !== generation.current) return;
      setUser(account); setBranch(branches.find(b => b.id === account.branchId) || null);
      setAccessPending(false); setAuthError('');
    } catch {
      if (version !== generation.current) return;
      clearAppData(); setUser(null); setBranch(null);
      setAuthError('Unable to load your Cloud account. Please try again.');
    } finally { if (version === generation.current) setReady(true); }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        sessionStorage.setItem('farmiq.recovery', 'true');
        window.location.hash = '/reset-password';
      }
      if (session?.user && event !== 'TOKEN_REFRESHED') {
        // Leave the auth callback before requesting profile/role data.
        setTimeout(() => { void loadAccount(); }, 0);
      } else if (!session) {
        ++generation.current; currentId.current = undefined;
        clearAppData(); cache.clear(); setUser(null); setBranch(null); setAccessPending(false); setReady(true);
      }
    });
    // INITIAL_SESSION also fires for an empty session.
    return () => { ++generation.current; subscription.unsubscribe(); };
  }, []);

  const login = async (email: string, password: string) => {
    setAuthError('');
    try { await loginWithPassword(email, password); await loadAccount(); return true; }
    catch { setAuthError('Sign-in failed. Check your Cloud account email and password.'); return false; }
  };
  const logout = () => { ++generation.current; clearAppData(); cache.clear(); setUser(null); setBranch(null); setAccessPending(false); void supabase.auth.signOut(); };
  const hasPermission = (permission: string) => Boolean(user && rolePermissions[user.role]?.includes(permission));
  const switchBranch = (branchId: string) => {
    if (user?.role !== 'super_admin') return;
    setBranch(branches.find(b => b.id === branchId) || null);
  };
  return <AuthContext.Provider value={{ user, branch, login, logout, isAuthenticated: !!user, isReady, accessPending, authError, hasPermission, switchBranch }}>{children}</AuthContext.Provider>;
};
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
