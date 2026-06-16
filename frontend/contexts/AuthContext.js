'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '@/lib/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const storedToken = localStorage.getItem('access_token');
      if (storedToken) {
        setToken(storedToken);
        try {
          const userData = await api.get('/api/auth/me');
          setUser(userData);
        } catch (err) {
          console.error('Failed to load user with stored token:', err);
          localStorage.removeItem('access_token');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    }
    loadUser();
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const data = await api.post('/api/auth/login', { email, password });
      localStorage.setItem('access_token', data.access_token);
      setToken(data.access_token);
      setUser(data.user);
      return data;
    } catch (err) {
      setUser(null);
      setToken(null);
      localStorage.removeItem('access_token');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (email, password, full_name) => {
    setIsLoading(true);
    try {
      const data = await api.post('/api/auth/signup', { email, password, full_name });
      localStorage.setItem('access_token', data.access_token);
      setToken(data.access_token);
      setUser(data.user);
      return data;
    } catch (err) {
      setUser(null);
      setToken(null);
      localStorage.removeItem('access_token');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.post('/api/auth/logout').catch(() => {});
    } finally {
      localStorage.removeItem('access_token');
      setToken(null);
      setUser(null);
      setIsLoading(false);
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        signup,
        logout,
        isLoading,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
