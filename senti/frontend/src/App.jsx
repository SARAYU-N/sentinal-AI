import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import Landing from './pages/Landing';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import GuestPortal from './pages/GuestPortal';
import ResponderDashboard from './pages/ResponderDashboard';
import IncidentView from './pages/IncidentView';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-crisis-900 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center animate-pulse">
          <span className="text-white text-xl">⚡</span>
        </div>
        <div className="text-slate-500 text-sm">Loading CrisisGrid AI...</div>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const roleRoutes = { admin: '/admin', staff: '/staff', guest: '/guest', responder: '/responder', security: '/staff' };
    return <Navigate to={roleRoutes[user.role] || '/guest'} replace />;
  }
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={user ? <Navigate to={getRoleHome(user.role)} /> : <Login />} />

      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <SocketProvider><AdminDashboard /></SocketProvider>
        </ProtectedRoute>
      } />
      <Route path="/staff" element={
        <ProtectedRoute allowedRoles={['staff', 'admin', 'security']}>
          <SocketProvider><StaffDashboard /></SocketProvider>
        </ProtectedRoute>
      } />
      <Route path="/guest" element={
        <ProtectedRoute allowedRoles={['guest', 'admin', 'staff']}>
          <SocketProvider><GuestPortal /></SocketProvider>
        </ProtectedRoute>
      } />
      <Route path="/responder" element={
        <ProtectedRoute allowedRoles={['responder', 'admin']}>
          <SocketProvider><ResponderDashboard /></SocketProvider>
        </ProtectedRoute>
      } />
      <Route path="/incidents" element={
        <ProtectedRoute>
          <SocketProvider><AdminDashboard defaultTab="incidents" /></SocketProvider>
        </ProtectedRoute>
      } />
      <Route path="/incidents/:id" element={
        <ProtectedRoute>
          <SocketProvider><IncidentView /></SocketProvider>
        </ProtectedRoute>
      } />
      <Route path="/analytics" element={
        <ProtectedRoute allowedRoles={['admin', 'staff']}>
          <SocketProvider><Analytics /></SocketProvider>
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute>
          <SocketProvider><Settings /></SocketProvider>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const getRoleHome = (role) => {
  const map = { admin: '/admin', staff: '/staff', guest: '/guest', responder: '/responder', security: '/staff' };
  return map[role] || '/guest';
};

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
