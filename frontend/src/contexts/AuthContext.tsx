import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import api, { setAccessToken } from '../lib/api';
import { AuthContext, type User, type UserSettings } from './authContextObject';

// ─────────────────────────────────────────────
// BOOTSTRAP SINGLETON — silent refresh khi app khởi động (sau F5)
// Promise nằm ở module scope: React StrictMode double-mount effect 2 lần
// vẫn chỉ chạy ĐÚNG 1 request refresh (nếu tạo promise trong effect, 2 request
// song song mang cùng cookie → reuse detection sẽ thu hồi cả phiên).
// ─────────────────────────────────────────────
let bootstrapPromise: Promise<User | null> | null = null;

function bootstrapSession(): Promise<User | null> {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      try {
        const { data } = await axios.post(
          '/api/v1/auth/refresh',
          {},
          { withCredentials: true }
        );
        setAccessToken(data.accessToken);
        const me = await api.get('/auth/me');
        return me.data.user as User;
      } catch {
        // Không có cookie / refresh hết hạn → guest, im lặng (không toast lỗi)
        setAccessToken(null);
        return null;
      }
    })();
  }
  return bootstrapPromise;
}

function getInitialTheme(): 'light' | 'dark' {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  const saved = localStorage.getItem('expense_tracker_theme');
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [guestTheme, setGuestTheme] = useState<'light' | 'dark'>(getInitialTheme);

  const theme: 'light' | 'dark' = user?.settings?.theme
    ? (user.settings.theme.toLowerCase() as 'light' | 'dark')
    : guestTheme;

  // Đồng bộ thuộc tính data-theme lên DOM + localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('expense_tracker_theme', theme);
  }, [theme]);

  // Kiểm tra phiên khi app khởi động (singleton — an toàn với StrictMode)
  useEffect(() => {
    let cancelled = false;
    bootstrapSession().then((restoredUser) => {
      if (!cancelled) {
        setUser(restoredUser);
        setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const updateSettings = async (settings: Partial<UserSettings>) => {
    const { data } = await api.put('/settings', settings);
    setUser((prev) => (prev ? { ...prev, settings: data.settings } : prev));
  };

  const toggleTheme = async () => {
    const next: 'light' | 'dark' = theme === 'dark' ? 'light' : 'dark';
    setGuestTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('expense_tracker_theme', next);
    if (user) {
      try {
        await updateSettings({ theme: next.toUpperCase() as 'LIGHT' | 'DARK' });
      } catch {
        // Giữ theme local nếu request mạng tạm thời lỗi
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        theme,
        toggleTheme,
        login,
        register,
        logout,
        updateSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
