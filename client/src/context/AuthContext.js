import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { authApi } from '../api/authApi';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await storage.getToken();
      
      if (storedToken) {
        setToken(storedToken);
        await verifyToken(storedToken);
      }
    } catch (error) {
      console.error('Error loading auth:', error);
      await clearAuth();
    } finally {
      setLoading(false);
    }
  };

  const verifyToken = async (tokenToVerify) => {
    setIsVerifying(true);
    try {
      const response = await authApi.getProfile();
      
      if (response.user) {
        await storage.setUser(response.user);
        setUser(response.user);
        return true;
      } else {
        await clearAuth();
        return false;
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        await clearAuth();
      } else {
        const storedUser = await storage.getUser();
        if (storedUser) {
          setUser(storedUser);
        }
      }
      return false;
    } finally {
      setIsVerifying(false);
    }
  };

  const clearAuth = async () => {
    await storage.clear();
    setToken(null);
    setUser(null);
  };

  const login = async (email, password) => {
    const response = await authApi.login(email, password);
    
    if (response.token && response.user) {
      await storage.setToken(response.token);
      await storage.setUser(response.user);
      setToken(response.token);
      setUser(response.user);
      return response;
    }
    
    throw new Error('Invalid response from server');
  };

  const register = async (userData) => {
    const response = await authApi.register(userData);
    
    if (response.token && response.user) {
      await storage.setToken(response.token);
      await storage.setUser(response.user);
      setToken(response.token);
      setUser(response.user);
      return response;
    }
    
    throw new Error('Invalid response from server');
  };

  const logout = useCallback(async () => {
    await clearAuth();
  }, []);

  const updateUser = async (userData) => {
    const response = await authApi.updateProfile(userData);
    
    if (response.user) {
      await storage.setUser(response.user);
      setUser(response.user);
      return response;
    }
    
    throw new Error('Failed to update profile');
  };

  const refreshUser = async () => {
    if (!token) return null;
    
    try {
      const response = await authApi.getProfile();
      if (response.user) {
        await storage.setUser(response.user);
        setUser(response.user);
        return response.user;
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
      if (error.response?.status === 401) {
        await logout();
      }
    }
    return null;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const response = await authApi.changePassword(currentPassword, newPassword);
    return response;
  };

  const value = {
    user,
    token,
    loading,
    isVerifying,
    isAuthenticated: !!token && !!user,
    login,
    register,
    logout,
    updateUser,
    refreshUser,
    changePassword
  };

  return (
    <AuthContext.Provider value={value}>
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

export default AuthContext;
