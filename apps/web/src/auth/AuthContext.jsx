import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../api/endpoints.js';

const TOKEN_KEY = 'sl_token';
const USER_KEY = 'sl_user';

const AuthContext = createContext(null);

function readUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [user, setUser] = useState(() => readUser());

  const login = useCallback(async (email, password) => {
    const data = await api.login(email, password); // throws on bad creds / network
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    // Full reload guarantees a clean slate: the imperative dashboard script binds listeners and
    // starts timers against the live DOM, so the simplest way to avoid any accumulation on
    // re-login is to drop everything and start fresh.
    window.location.reload();
  }, []);

  const value = {
    token,
    user,
    isAuthed: !!token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
