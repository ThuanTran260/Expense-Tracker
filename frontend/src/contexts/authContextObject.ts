import { createContext } from 'react';

export interface UserSettings {
  theme: 'LIGHT' | 'DARK';
  currency: 'VND' | 'USD';
  language: string;
  alertThreshold: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  settings: UserSettings | null;
}

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateSettings: (settings: Partial<UserSettings>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
