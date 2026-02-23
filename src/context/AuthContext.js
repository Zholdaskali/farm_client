import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await api.get('/auth/user/');
      setUser(response.data);
      setIsAuthenticated(true);
    } catch (error) {
      console.log('Not authenticated:', error.response?.status);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      console.log('1. Sending login request with data:', { username, password });
      
      // ВАЖНО: POST запрос, не GET!
      const response = await api.post('/auth/login/', {
        username,
        password
      });
      
      console.log('2. Login response:', response);
      console.log('3. Cookies after login:', document.cookie);
      
      if (response.status === 200) {
        // После успешного входа, получаем данные пользователя
        const userResponse = await api.get('/auth/user/');
        console.log('4. User data:', userResponse.data);
        
        setUser(userResponse.data);
        setIsAuthenticated(true);
        return { success: true };
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      console.error('Error response:', error.response?.data);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Ошибка входа' 
      };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout/');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register/', userData);
      return { 
        success: true, 
        message: response.data.message 
      };
    } catch (error) {
      return { 
        success: false, 
        errors: error.response?.data || { error: 'Ошибка регистрации' }
      };
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    register,
    isAdmin: user?.user_type === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};