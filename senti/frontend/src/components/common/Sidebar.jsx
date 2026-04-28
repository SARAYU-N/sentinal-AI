import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, LayoutDashboard, AlertTriangle, Users, Radio,
  BarChart3, Settings, LogOut, ChevronLeft, ChevronRight,
  Wifi, WifiOff, Zap, Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const NAV_ITEMS = {
  admin: [
    { to: '/admin', icon: LayoutDashboard, label: 'Command Center' },
    { to: '/incidents', icon: AlertTriangle, label: 'Incidents', badge: 'live' },
    { to: '/responders', icon: Users, label: 'Responders' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
  staff: [
    { to: '/staff', icon: LayoutDashboard, label: 'Staff Dashboard' },
    { to: '/incidents', icon: AlertTriangle, label: 'Incidents' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
  responder: [
    { to: '/responder', icon: Radio, label: 'My Assignments' },
    { to: '/incidents', icon: AlertTriangle, label: 'All Incidents' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
  guest: [
    { to: '/guest', icon: Shield, label: 'My Safety' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { connected, liveIncidents } = useSocket();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const links = NAV_ITEMS[user?.role] || NAV_ITEMS.guest;
  const activeCount = liveIncidents.filter(i => !['resolved', 'false_alarm'].includes(i.status)).length;

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative flex flex-col bg-crisis-800 border-r border-white/5 h-screen sticky top-0 z-40 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5 min-h-[72px]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-red-500/30">
          <Zap size={18} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <div className="font-bold text-white text-sm leading-tight">CrisisGrid</div>
              <div className="text-[10px] text-slate-500 font-medium tracking-wider uppercase">AI Response</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Connection Status */}
      <div className={`flex items-center gap-2 px-4 py-2 ${collapsed ? 'justify-center' : ''}`}>
        {connected
          ? <><span className="status-dot online" />{!collapsed && <span className="text-xs text-green-400">Live</span>}</>
          : <><span className="status-dot offline" />{!collapsed && <span className="text-xs text-slate-500">Offline</span>}</>}
        {!collapsed && activeCount > 0 && (
          <span className="ml-auto bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full animate-pulse-fast">
            {activeCount}
          </span>
        )}
      </div>

      {/* Venue */}
      {!collapsed && (
        <div className="mx-3 mb-2 p-3 rounded-xl bg-white/3 border border-white/5">
          <div className="flex items-center gap-2">
            <Building2 size={14} className="text-slate-500" />
            <span className="text-xs text-slate-400 truncate">Grand Horizon Hotel</span>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto">
        {links.map(({ to, icon: Icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin' || to === '/staff' || to === '/responder' || to === '/guest'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1">
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
            {!collapsed && badge === 'live' && activeCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                {activeCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-white/5 p-3">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
            {user?.name?.[0] || 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate">{user?.name}</div>
              <div className="text-xs text-slate-500 capitalize">{user?.role}</div>
            </div>
          )}
          {!collapsed && (
            <button onClick={() => { logout(); navigate('/login'); }} className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded">
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute top-1/2 -right-3 w-6 h-6 bg-crisis-700 border border-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-crisis-600 transition-all z-50 shadow-lg"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  );
}
