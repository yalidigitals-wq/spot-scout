import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getStoredToken, storeTokens, clearTokens } from '../services/storage';

interface AuthContextType {
  userToken: string | null;
  isLoading: boolean;
  login: (access: string, refresh: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const token = await getStoredToken();
      setUserToken(token);
    } catch (e) {
      console.warn('Auth check failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (access: string, refresh: string) => {
    await storeTokens(access, refresh);
    setUserToken(access);
  };

  const logout = async () => {
    await clearTokens();
    setUserToken(null);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ userToken, isLoading, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useToken() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useToken must be used within an AuthProvider');
  }
  return context;
}
