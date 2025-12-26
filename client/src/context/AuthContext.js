import React, { createContext, useState, useContext, useEffect } from 'react';
import { storage } from '../utils/storage';
import { authApi } from '../api/authApi';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await storage.getToken();
      const storedUser = await storage.getUser();
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);
      }
    } catch (error) {
      console.error('Error loading auth:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await authApi.login(email, password);
    
    if (response.token) {
      await storage.setToken(response.token);
      await storage.setUser(response.user);
      setToken(response.token);
      setUser(response.user);
    }
    
    return response;
  };

  const register = async (userData) => {
    const response = await authApi.register(userData);
    
    if (response.token) {
      await storage.setToken(response.token);
      await storage.setUser(response.user);
      setToken(response.token);
      setUser(response.user);
    }
    
    return response;
  };

  const logout = async () => {
    await storage.clear();
    setToken(null);
    setUser(null);
  };

  const updateUser = async (userData) => {
    const response = await authApi.updateProfile(userData);
    
    if (response.user) {
      await storage.setUser(response.user);
      setUser(response.user);
    }
    
    return response;
  };

  const refreshUser = async () => {
    try {
      const response = await authApi.getProfile();
      if (response.user) {
        await storage.setUser(response.user);
        setUser(response.user);
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        updateUser,
        refreshUser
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
