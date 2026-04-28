import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Demo users for offline/demo mode
const DEMO_USERS = {
  admin: { _id: 'demo-admin', name: 'Alex Morgan', email: 'admin@crisisgrid.demo', role: 'admin', venueId: 'demo-venue' },
  staff: { _id: 'demo-staff', name: 'Sarah Chen', email: 'staff@crisisgrid.demo', role: 'staff', venueId: 'demo-venue' },
  guest: { _id: 'demo-guest', name: 'John Guest', email: 'guest@crisisgrid.demo', role: 'guest', venueId: 'demo-venue' },
  responder: { _id: 'demo-responder', name: 'Mike Torres', email: 'responder@crisisgrid.demo', role: 'responder', venueId: 'demo-venue' },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('cg_token'));
  const [loading, setLoading] = useState(true);
  const [demoMode] = useState(import.meta.env.VITE_DEMO_MODE === 'true');

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/auth/me`);
      setUser(data.user);
    } catch {
      // If backend unavailable, check for demo token
      const storedUser = localStorage.getItem('cg_user');
      if (storedUser) setUser(JSON.parse(storedUser));
      else logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('cg_token', data.token);
      localStorage.setItem('cg_user', JSON.stringify(data.user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      toast.success(`Welcome back, ${data.user.name}!`);
      return data.user;
    } catch (err) {
      // Demo mode fallback
      if (demoMode || err.code === 'ERR_NETWORK') {
        const role = email.split('@')[0];
        const demoUser = DEMO_USERS[role] || DEMO_USERS.guest;
        const fakeToken = 'demo-token-' + role;
        setToken(fakeToken);
        setUser(demoUser);
        localStorage.setItem('cg_token', fakeToken);
        localStorage.setItem('cg_user', JSON.stringify(demoUser));
        toast.success(`Demo mode — Welcome, ${demoUser.name}!`);
        return demoUser;
      }
      throw new Error(err.response?.data?.message || 'Login failed');
    }
  };

  const demoLogin = async (role) => {
    try {
      const { data } = await axios.post(`${API_URL}/auth/demo-login`, { role });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('cg_token', data.token);
      localStorage.setItem('cg_user', JSON.stringify(data.user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    } catch {
      const demoUser = DEMO_USERS[role] || DEMO_USERS.admin;
      const fakeToken = 'demo-token-' + role;
      setToken(fakeToken);
      setUser(demoUser);
      localStorage.setItem('cg_token', fakeToken);
      localStorage.setItem('cg_user', JSON.stringify(demoUser));
    }
    toast.success(`Logged in as ${role} (demo mode)`);
    return DEMO_USERS[role];
  };

  const register = async (data) => {
    try {
      const res = await axios.post(`${API_URL}/auth/register`, data);
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('cg_token', res.data.token);
      localStorage.setItem('cg_user', JSON.stringify(res.data.user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      toast.success('Account created!');
      return res.data.user;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Registration failed');
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('cg_token');
    localStorage.removeItem('cg_user');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, demoMode, login, demoLogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
