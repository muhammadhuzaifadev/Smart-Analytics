import { createContext, useContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from 'firebase/auth';
import { auth, signInWithGoogle, firebaseSignOut } from '../firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]                     = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading]               = useState(true); // true jab tak Firebase check na kare

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const isGoogle = firebaseUser.providerData[0]?.providerId === 'google.com';
        setUser({
          uid:           firebaseUser.uid,
          name:          firebaseUser.displayName || 'User',
          email:         firebaseUser.email,
          photo:         firebaseUser.photoURL || '',
          emailVerified: isGoogle ? true : firebaseUser.emailVerified,
          provider:      isGoogle ? 'google' : 'email',
        });
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false); // Firebase check complete
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    const result = await signInWithGoogle();
    return result.user;
  };

  const register = async (data) => {
    const result = await createUserWithEmailAndPassword(auth, data.workEmail, data.password);
    await updateProfile(result.user, { displayName: data.fullName });
    await sendEmailVerification(result.user);
    return result.user;
  };

  const login = async ({ email, password }) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  };

  const logout = async () => {
    await firebaseSignOut();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, loginWithGoogle, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}