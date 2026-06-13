"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  user: any | null;
  tenantId: string | null;
  tenantName: string | null;
  login: (userData: any, token: string, tId: string, tName: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [tenantName, setTenantName] = useState<string | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedTenantId = localStorage.getItem('tenantId');
    const savedTenantName = localStorage.getItem('tenantName');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedTenantId) {
      setTenantId(savedTenantId);
      setTenantName(savedTenantName);
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error("Kullanıcı verisi okunamadı:", e);
        }
      }
    }
  }, []);

  const login = (userData: any, token: string, tId: string, tName: string) => {
    setUser(userData);
    setTenantId(tId);
    setTenantName(tName);
    localStorage.setItem('token', token);
    localStorage.setItem('tenantId', tId);
    localStorage.setItem('tenantName', tName);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setTenantId(null);
    setTenantName(null);
    localStorage.removeItem('token');
    localStorage.removeItem('tenantId');
    localStorage.removeItem('tenantName');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, tenantId, tenantName, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};