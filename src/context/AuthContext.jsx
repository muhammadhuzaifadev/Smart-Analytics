import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const DUMMY_USERS_KEY = 'sa_users';
const SESSION_KEY = 'sa_session';

function getStoredUsers() {
  try { return JSON.parse(localStorage.getItem(DUMMY_USERS_KEY)) || []; }
  catch { return []; }
}

function getStoredSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }
  catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getStoredSession();
    if (session) { setUser(session); setIsAuthenticated(true); }
    setLoading(false);
  }, []);

  const login = ({ email, password }) => {
    const users = getStoredUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!found) throw new Error('Invalid email or password.');
    const sessionUser = { name: found.name, email: found.email, businessName: found.businessName };
    setUser(sessionUser);
    setIsAuthenticated(true);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  };

  const register = (data) => {
    const users = getStoredUsers();
    const exists = users.find(u => u.email.toLowerCase() === data.workEmail.toLowerCase());
    if (exists) throw new Error('An account with this email already exists.');
    const newUser = {
      name: data.fullName, email: data.workEmail, password: data.password,
      businessName: data.businessName, businessCategory: data.businessCategory,
    };
    users.push(newUser);
    localStorage.setItem(DUMMY_USERS_KEY, JSON.stringify(users));
    const sessionUser = { name: newUser.name, email: newUser.email, businessName: newUser.businessName };
    setUser(sessionUser);
    setIsAuthenticated(true);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  };

  // ── NEW: update user profile everywhere ──
  const updateUser = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));

    // Also update in stored users list so next login reflects the change
    const users = getStoredUsers();
    const idx = users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates };
      localStorage.setItem(DUMMY_USERS_KEY, JSON.stringify(users));
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout, register, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}