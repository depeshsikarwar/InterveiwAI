import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, AuthSession } from '../types';
import {
  loginUser,
  registerUser,
  fetchCurrentUser,
  switchWorkspaceRole,
  setAuthToken,
  getAuthToken
} from '../services/api';
import { ROLE_CONFIGS, RoleConfiguration } from '../config/roleConfig';

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  currentPath: string;
  navigate: (path: string) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (params: any) => Promise<void>;
  logout: () => void;
  switchRole: (targetRole: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const navigate = (path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
  };

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      const token = getAuthToken();
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const profile = await fetchCurrentUser();
        setUser(profile);
        const roleConfig = ROLE_CONFIGS[profile.role];
        if (!window.location.pathname.startsWith(roleConfig.routePrefix)) {
          navigate(roleConfig.landingPath);
        }
      } catch {
        setAuthToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  const applySession = (session: AuthSession) => {
    setUser(session.user);
    const config = ROLE_CONFIGS[session.user.role];
    navigate(config.landingPath);
  };

  const login = async (email: string, password: string) => {
    const session = await loginUser(email, password);
    applySession(session);
  };

  const register = async (params: any) => {
    const session = await registerUser(params);
    applySession(session);
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    navigate('/');
  };

  const switchRole = async (targetRole: UserRole) => {
    const session = await switchWorkspaceRole(targetRole);
    applySession(session);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, currentPath, navigate, login, register, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function useUser() {
  return useAuth().user;
}

export function useRole(): { activeRole: UserRole | null; roleConfig: RoleConfiguration | null; authorizedRoles: UserRole[] } {
  const user = useUser();
  if (!user) return { activeRole: null, roleConfig: null, authorizedRoles: [] };
  return {
    activeRole: user.role,
    roleConfig: ROLE_CONFIGS[user.role],
    authorizedRoles: user.roles || [user.role]
  };
}

export function usePermissions() {
  const user = useUser();
  const permissions = user?.permissions || [];
  return {
    permissions,
    hasPermission: (perm: string) => permissions.includes(perm)
  };
}
