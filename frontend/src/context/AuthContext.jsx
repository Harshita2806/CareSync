import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('caresync_token'));
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const storedToken = localStorage.getItem('caresync_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.getProfile();
        if (res.success && res.user) {
          setUser(res.user);
        } else {
          logout();
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await api.login({ email, password });
      if (data.success) {
        localStorage.setItem('caresync_token', data.token);
        setToken(data.token);
        setUser(data.user);
        addToast(`Welcome back, ${data.user.name}!`, 'success');
        return { success: true, user: data.user };
      } else {
        addToast(data.message || 'Login failed', 'error');
        return { success: false, message: data.message };
      }
    } catch (err) {
      addToast('Network error during login. Please try again.', 'error');
      return { success: false, message: err.message };
    }
  };

  const register = async (userData) => {
    try {
      const data = await api.register(userData);
      if (data.success) {
        localStorage.setItem('caresync_token', data.token);
        setToken(data.token);
        setUser(data.user);
        addToast('Registration successful! Welcome to CareSync.', 'success');
        return { success: true };
      } else {
        addToast(data.message || 'Registration failed', 'error');
        return { success: false, message: data.message };
      }
    } catch (err) {
      addToast('Network error during registration.', 'error');
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('caresync_token');
    setToken(null);
    setUser(null);
    addToast('You have been signed out safely.', 'info');
  };

  const refreshUser = async () => {
    try {
      const res = await api.getProfile();
      if (res.success) {
        setUser(res.user);
      }
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        isDoctor: user?.role === 'doctor',
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
