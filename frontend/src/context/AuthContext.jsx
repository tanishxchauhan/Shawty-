import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, signupUser } from '../services/api';
import { MOCK_USER } from '../data/mockData';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Pre-seed with mock logged-in user so application starts ready for management
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('authUser');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return MOCK_USER;
      }
    }
    return MOCK_USER; // Default logged in state as requested for interactive dashboard
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('authUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('authUser');
    }
  }, [user]);

  const login = async (credentials) => {
    setLoading(true);
    const res = await loginUser(credentials);
    setLoading(false);

    if (res.success) {
      setUser(res.data);
      return { success: true };
    } else {
      return { success: false, error: res.error };
    }
  };

  const signup = async (userData) => {
    setLoading(true);
    const res = await signupUser(userData);
    setLoading(false);

    if (res.success) {
      setUser(res.data);
      return { success: true };
    } else {
      return { success: false, error: res.error };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authUser');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
