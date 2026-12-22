import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { api, backendOrigin } from '../services/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  updateUser: (updates: Partial<User>) => void;
  loading: boolean;
  socket: Socket | null;
  login: (email: string, password: string) => Promise<void>;
  registerCompany: (
    companyName: string,
    ownerName: string,
    email: string,
    password: string
  ) => Promise<{ requiresVerification?: boolean; email?: string; message?: string }>;
  verifyEmail: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) {
      socket?.disconnect();
      setSocket(null);
      return;
    }
    const s = io(backendOrigin || undefined, { withCredentials: true });
    s.emit('join', user.id);
    setSocket(s);
    return () => {
      s.disconnect();
    };
  }, [user?.id]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    setUser(res.data.user);
  };

  const registerCompany = async (
    companyName: string,
    ownerName: string,
    email: string,
    password: string
  ) => {
    const res = await api.post('/auth/register-company', {
      companyName,
      ownerName,
      email,
      password,
    });
    if (res.data.user) {
      setUser(res.data.user);
    }
    return res.data;
  };

  const verifyEmail = async (email: string, code: string) => {
    const res = await api.post('/auth/verify-email', { email, code });
    setUser(res.data.user);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    setUser((currentUser) => currentUser ? { ...currentUser, ...updates } : currentUser);
  };

  return (
    <AuthContext.Provider value={{ user, updateUser, loading, socket, login, registerCompany, verifyEmail, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
