import React, { useState } from 'react';
import { Bell, Search, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../../context/SocketContext';
import { MOCK_ALERTS } from '../../data/mockData';
import { format } from 'date-fns';

export default function Navbar({ title }) {
  const { liveAlerts } = useSocket();
  const [showAlerts, setShowAlerts] = useState(false);
  const alerts = liveAlerts.length > 0 ? liveAlerts : MOCK_ALERTS;
  const unread = alerts.filter(a => a.isActive).length;

  return (
    <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-crisis-900/80 backdrop-blur-sm sticky top-0 z-30">
      <div>
        <h1 className="text-base font-semibold text-white">{title}</h1>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Clock size={11} />
          <span>{format(new Date(), 'EEEE, MMM d • HH:mm')}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search incidents..."
            className="bg-crisis-800 border border-white/8 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-blue-500/40 w-52"
          />
        </div>

        {/* Alerts bell */}
        <div className="relative">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="relative w-9 h-9 rounded-xl bg-crisis-800 border border-white/8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-crisis-700 transition-all"
          >
            <Bell size={16} />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center animate-pulse-fast">
                {unread}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showAlerts && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-12 w-80 glass rounded-2xl border border-white/8 overflow-hidden z-50 shadow-2xl"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                  <span className="text-sm font-semibold text-white">Active Alerts</span>
                  <span className="badge-critical">{unread} active</span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
                  {alerts.slice(0, 5).map((a, i) => (
                    <div key={a._id || i} className="px-4 py-3 hover:bg-white/3 transition-colors">
                      <div className="text-xs font-semibold text-white">{a.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">{a.message}</div>
                      <div className="text-xs text-slate-600 mt-1">{format(new Date(a.createdAt || Date.now()), 'HH:mm')}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 rounded-full px-3 py-1.5">
          <span className="status-dot critical" />
          <span className="text-xs font-semibold text-red-400">LIVE</span>
        </div>
      </div>
    </header>
  );
}
