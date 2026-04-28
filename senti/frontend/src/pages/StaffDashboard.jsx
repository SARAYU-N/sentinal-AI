import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Shield, AlertTriangle, CheckCircle, Clock, MapPin,
  Bell, Layers, ChevronRight, Plus, Radio, Zap, Lock,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import { MOCK_INCIDENTS, MOCK_SENSORS, MOCK_VENUE } from '../data/mockData';
import toast from 'react-hot-toast';

const FLOORS = [
  { floor: 1, name: 'Lobby', capacity: 300, current: 180, status: 'normal', zones: ['Reception', 'Gift Shop', 'Utility'] },
  { floor: 2, name: 'Grand Ballroom', capacity: 800, current: 720, status: 'critical', zones: ['Ballroom A', 'Ballroom B', 'Foyer'] },
  { floor: 3, name: 'Restaurant & Spa', capacity: 200, current: 87, status: 'evacuating', zones: ['Restaurant', 'Kitchen', 'Spa'] },
  { floor: 4, name: 'Pool & Fitness', capacity: 150, current: 45, status: 'normal', zones: ['Pool', 'Gym', 'Sauna'] },
  { floor: 5, name: 'Business Center', capacity: 100, current: 32, status: 'normal', zones: ['Conference A', 'Conference B', 'Offices'] },
];

export default function StaffDashboard() {
  const [activeFloor, setActiveFloor] = useState(null);
  const [safeCount, setSafeCount] = useState({});
  const [lockedZones, setLockedZones] = useState(new Set());
  const [alarmActive, setAlarmActive] = useState(true);

  const markSafe = (floorId) => {
    setSafeCount(prev => ({ ...prev, [floorId]: (prev[floorId] || 0) + 1 }));
    toast.success('Marked safe');
  };

  const toggleLock = (zone) => {
    setLockedZones(prev => {
      const next = new Set(prev);
      next.has(zone) ? next.delete(zone) : next.add(zone);
      return next;
    });
    toast.success(`Zone ${lockedZones.has(zone) ? 'unlocked' : 'locked'}`);
  };

  const getFloorColor = (status) => ({
    normal: 'border-white/10 bg-white/3',
    warning: 'border-amber-500/30 bg-amber-500/5',
    critical: 'border-red-500/30 bg-red-500/5',
    evacuating: 'border-orange-500/30 bg-orange-500/5',
  })[status] || 'border-white/10';

  const getStatusBadge = (status) => ({
    normal: 'badge-low',
    warning: 'badge-medium',
    critical: 'badge-critical',
    evacuating: 'badge-high',
  })[status] || 'badge-low';

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Staff Operations Panel" />

        {/* Evacuation Banner */}
        {alarmActive && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            className="bg-red-500/20 border-b border-red-500/30 px-6 py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <Bell size={16} className="text-red-400 animate-pulse" />
              <span className="text-sm font-bold text-red-400">EVACUATION IN PROGRESS — FLOORS 3-5</span>
              <span className="text-xs text-slate-400">87 guests evacuating via Stairwells B & C</span>
            </div>
            <button onClick={() => setAlarmActive(false)} className="text-xs text-slate-500 hover:text-slate-300">Dismiss</button>
          </motion.div>
        )}

        <div className="p-6 space-y-6">
          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Occupancy', value: '1,847', sub: '/ 2,400 capacity', color: 'text-blue-400', icon: Users },
              { label: 'Being Evacuated', value: '87', sub: 'Floors 3-5', color: 'text-amber-400', icon: AlertTriangle },
              { label: 'Confirmed Safe', value: Object.values(safeCount).reduce((a, b) => a + b, 0), sub: 'marked by staff', color: 'text-green-400', icon: CheckCircle },
              { label: 'Locked Zones', value: lockedZones.size, sub: 'access restricted', color: 'text-red-400', icon: Lock },
            ].map((m, i) => (
              <div key={i} className="card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">{m.label}</p>
                    <p className={`text-2xl font-bold mt-1 ${m.color}`}>{m.value}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{m.sub}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center">
                    <m.icon size={18} className={m.color} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Floor Management */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Layers size={14} className="text-blue-400" />
                Floor Status & Management
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FLOORS.map(floor => (
                <motion.div
                  key={floor.floor}
                  whileHover={{ scale: 1.01 }}
                  className={`card border cursor-pointer transition-all ${getFloorColor(floor.status)} ${activeFloor === floor.floor ? 'ring-1 ring-blue-500/40' : ''}`}
                  onClick={() => setActiveFloor(activeFloor === floor.floor ? null : floor.floor)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400">
                        {floor.floor < 0 ? 'B' : floor.floor}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{floor.name}</div>
                        <div className="text-xs text-slate-500">Floor {floor.floor}</div>
                      </div>
                    </div>
                    <span className={getStatusBadge(floor.status)}>{floor.status}</span>
                  </div>

                  {/* Occupancy bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>{floor.current} / {floor.capacity}</span>
                      <span>{Math.round((floor.current / floor.capacity) * 100)}%</span>
                    </div>
                    <div className="h-1.5 bg-crisis-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(floor.current / floor.capacity) * 100}%` }}
                        className={`h-full rounded-full ${
                          floor.current / floor.capacity > 0.9 ? 'bg-red-500' :
                          floor.current / floor.capacity > 0.7 ? 'bg-amber-500' : 'bg-green-500'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={e => { e.stopPropagation(); markSafe(floor.floor); }}
                      className="flex-1 text-xs bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg py-1.5 hover:bg-green-500/20 flex items-center justify-center gap-1"
                    >
                      <CheckCircle size={11} /> Mark Safe
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); toast.success(`PA announcement sent to Floor ${floor.floor}`); }}
                      className="flex-1 text-xs bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg py-1.5 hover:bg-blue-500/20 flex items-center justify-center gap-1"
                    >
                      <Radio size={11} /> Announce
                    </button>
                  </div>

                  {/* Zone detail (expanded) */}
                  <AnimatePresence>
                    {activeFloor === floor.floor && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-3 pt-3 border-t border-white/5 overflow-hidden"
                      >
                        <p className="text-xs text-slate-500 mb-2">Zones on this floor:</p>
                        {floor.zones.map(zone => (
                          <div key={zone} className="flex items-center justify-between py-1.5">
                            <span className="text-xs text-slate-300 flex items-center gap-2">
                              <MapPin size={10} className="text-slate-500" />
                              {zone}
                              {lockedZones.has(zone) && <Lock size={10} className="text-red-400" />}
                            </span>
                            <button
                              onClick={e => { e.stopPropagation(); toggleLock(zone); }}
                              className={`text-xs px-2 py-0.5 rounded-lg border transition-all ${
                                lockedZones.has(zone)
                                  ? 'border-green-500/30 text-green-400 hover:bg-green-500/10'
                                  : 'border-red-500/30 text-red-400 hover:bg-red-500/10'
                              }`}
                            >
                              {lockedZones.has(zone) ? 'Unlock' : 'Lock'}
                            </button>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Active Incidents */}
          <div>
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <AlertTriangle size={14} className="text-red-400" /> Active Incidents Requiring Staff Action
            </h2>
            <div className="space-y-3">
              {MOCK_INCIDENTS.filter(i => !['resolved', 'false_alarm'].includes(i.status)).map(inc => (
                <div key={inc._id} className="card border border-white/8 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${inc.severity === 'critical' ? 'bg-red-500 animate-pulse' : 'bg-amber-500'}`} />
                    <div>
                      <div className="text-sm font-semibold text-white">{inc.title}</div>
                      <div className="text-xs text-slate-500">Floor {inc.location.floor} · {inc.location.zone}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`badge-${inc.severity}`}>{inc.severity}</span>
                    <button
                      onClick={() => toast.success('Action taken')}
                      className="text-xs bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg px-2 py-1 hover:bg-blue-500/20"
                    >
                      Respond
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
