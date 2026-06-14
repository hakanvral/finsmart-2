"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  user: any | null;
  tenantId: string | null;
  tenantName: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (userData: any, token: string, tId: string, tName: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [tenantName, setTenantName] = useState<string | null>(null);
  
  // Başlangıçta sistemin verileri okuması için loading true başlar
  const [loading, setLoading] = useState<boolean>(true); 

  useEffect(() => {
    const checkAuth = () => {
      try {
        const savedToken = localStorage.getItem('token');
        const savedTenantId = localStorage.getItem('tenantId');
        const savedTenantName = localStorage.getItem('tenantName');
        const savedUser = localStorage.getItem('user');

        // Eğer tüm veriler eksiksiz bir şekilde tarayıcıdaysa içeri al
        if (savedToken && savedTenantId && savedUser) {
          setUser(JSON.parse(savedUser));
          setTenantId(savedTenantId);
          setTenantName(savedTenantName);
        } else {
          // Verilerden biri bile eksikse (örn: token var ama user yoksa)
          // Bozuk bir state'te takılı kalmamak için her şeyi temizle
          localStorage.removeItem('token');
          localStorage.removeItem('tenantId');
          localStorage.removeItem('tenantName');
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error("Kimlik doğrulama verisi okunamadı, önbellek temizleniyor:", error);
      } finally {
        // FINALLY: Yukarıda ne hata olursa olsun, işlemler bittiğinde loading'i ZORLA false yap!
        // Bu sayede ekran asla "Yükleniyor..." yazısında asılı kalamaz.
        setLoading(false); 
      }
    };

    checkAuth();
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

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, tenantId, tenantName, isAuthenticated, loading, login, logout }}>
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