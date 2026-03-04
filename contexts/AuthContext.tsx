import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginCredentials } from '../types';
import { DataService } from '../services/dataService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (name: string, password: string, role: any, vehiclePlate?: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem('logistica_pro_user');
      const token = localStorage.getItem('logistica_pro_token');

      if (storedUser && token) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.error("Failed to parse stored user", e);
          localStorage.removeItem('logistica_pro_user');
          localStorage.removeItem('logistica_pro_token');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      const { user, token } = await DataService.login(credentials);
      setUser(user);
      localStorage.setItem('logistica_pro_user', JSON.stringify(user));
      localStorage.setItem('logistica_pro_token', token);
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  };

  const register = async (name: string, password: string, role: any, vehiclePlate?: string) => {
    try {
      const { user, token } = await DataService.register(name, password, role, vehiclePlate);
      setUser(user);
      localStorage.setItem('logistica_pro_user', JSON.stringify(user));
      localStorage.setItem('logistica_pro_token', token);
    } catch (error) {
      console.error("Registration failed", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('logistica_pro_user');
    localStorage.removeItem('logistica_pro_token');
    window.location.href = '/'; 
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
