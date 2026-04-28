import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Navigation2, MapPin, Users, AlertTriangle, CheckCircle,
  Clock, Radio, Phone, Map, ChevronRight, Shield, Flame, Heart,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import { MOCK_INCIDENTS, MOCK_RESPONDERS } from '../data/mockData';
import toast from 'react-hot-toast';

const MY_ASSIGNMENTS = [
  {
    id: 'a1',
    incident: MOCK_INCIDENTS[0],
    type: 'fire_response',
    status: 'on_scene',
    eta: 0,
    distance: '0.0 km',
    arrivedAt: new Date(Date.now() - 3 * 60000),
    zone: 'Restaurant Kitchen',
    floor: 3,
    instructions: [
      'Contain fire to kitchen area — suppression in progress',
      'Coordinate with evacuation team for floors 3-5',
      'Check for gas line exposure before full suppression',
      'Report to Command: victim count and fire perimeter',
    ],
  },
];

export default function ResponderDashboard() {
  const [status, setStatus] = useState('on_scene');
  const [activeAssignment] = useState(MY_ASSIGNMENTS[0]);
  const [tab, setTab] = useState('active');

  const updateStatus = (newStatus) => {
    setStatus(newStatus);
    toast.success(`Status updated: ${newStatus.replace('_', ' ')}`);
  };

  const STATUS_OPTIONS = ['available', 'responding', 'on_scene', 'returning'];

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Responder Field Dashboard" />

        <div className="p-6 space-y-6">
          {/* Status Bar */}
          <div className="card flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                status === 'on_scene' ? 'bg-red-500/20 text-red-400' :
                status === 'responding' ? 'bg-amber-500/20 text-amber-400' :
                'bg-green-500/20 text-green-400'
              }`}>
                <Shield size={18} />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Unit Alpha — Fire</div>
                <div className="text-xs text-slate-500">SFFD · Badge FF-001</div>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              {STATUS_OPTIONS.map(s => (
                <button
                  key={s}
                  onClick={() => updateStatus(s)}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium capitalize transition-all ${
                    status === s
                      ? s === 'on_scene' ? 'bg-red-500/30 border-red-500/50 text-red-400' :
                        s === 'responding' ? 'bg-amber-500/30 border-amber-500/50 text-amber-400' :
                        'bg-green-500/30 border-green-500/50 text-green-400'
                      : 'bg-white/3 border-white/10 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-crisis-800 rounded-xl p-1">
            {['active', 'map', 'history'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                  tab === t ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === 'active' && activeAssignment && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              {/* Current Assignment */}
              <div className="card border border-red-500/30 bg-red-500/5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className="badge-critical mb-2 inline-flex">ACTIVE ASSIGNMENT</span>
                    <h2 className="text-base font-bold text-white">{activeAssignment.incident.title}</h2>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                      <MapPin size={11} /> Floor {activeAssignment.floor} · {activeAssignment.zone}
                      <span>·</span>
                      <Clock size={11} /> Arrived {Math.floor((Date.now() - activeAssignment.arrivedAt.getTime()) / 60000)} min ago
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">AI Confidence</div>
                    <div className="text-lg font-bold text-red-400">{activeAssignment.incident.aiVerification.confidence}%</div>
                  </div>
                </div>

                {/* Victim count */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { label: 'People Affected', value: activeAssignment.incident.affectedPeople, color: 'text-amber-400' },
                    { label: 'On Scene ETA', value: '0 min', color: 'text-green-400' },
                    { label: 'Severity', value: activeAssignment.incident.severity, color: 'text-red-400' },
                  ].map((m, i) => (
                    <div key={i} className="bg-black/20 rounded-xl p-3 text-center">
                      <div className={`text-lg font-bold ${m.color} capitalize`}>{m.value}</div>
                      <div className="text-xs text-slate-500">{m.label}</div>
                    </div>
                  ))}
                </div>

                {/* Instructions */}
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Field Instructions</div>
                  <div className="space-y-2">
                    {activeAssignment.instructions.map((inst, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 text-xs flex items-center justify-center flex-shrink-0 font-bold">{i + 1}</span>
                        <span className="text-xs text-slate-300 leading-relaxed">{inst}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Call Command', icon: Phone, color: 'blue', action: () => toast.success('Calling command...') },
                  { label: 'Request Backup', icon: Radio, color: 'amber', action: () => toast.success('Backup requested') },
                  { label: 'Mark Contained', icon: CheckCircle, color: 'green', action: () => toast.success('Containment reported') },
                  { label: 'Victim Report', icon: Users, color: 'red', action: () => toast('Submit victim count', { icon: '📋' }) },
                ].map(({ label, icon: Icon, color, action }, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={action}
                    className={`card border flex items-center gap-3 p-4 transition-all ${
                      color === 'blue' ? 'border-blue-500/20 hover:bg-blue-500/10 text-blue-400' :
                      color === 'green' ? 'border-green-500/20 hover:bg-green-500/10 text-green-400' :
                      color === 'amber' ? 'border-amber-500/20 hover:bg-amber-500/10 text-amber-400' :
                      'border-red-500/20 hover:bg-red-500/10 text-red-400'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="text-sm font-semibold text-white">{label}</span>
                  </motion.button>
                ))}
              </div>

              {/* Venue Info */}
              <div className="card border border-white/8">
                <h3 className="text-sm font-semibold text-white mb-3">Venue Intelligence</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Building</span>
                    <span className="text-white">Grand Horizon Hotel (24 floors)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Entry Point</span>
                    <span className="text-green-400">Service entrance — Harbor Blvd (rear)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fire Suppression</span>
                    <span className="text-white">Wet pipe sprinklers — Zones A, B, C</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Gas Shutoff</span>
                    <span className="text-amber-400">Basement B1 — Utility Room 101</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Elevator Shaft</span>
                    <span className="text-red-400">DISABLED — Emergency mode</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'map' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card h-96 flex items-center justify-center border border-white/8">
              <div className="text-center">
                <Map size={48} className="text-blue-400 mx-auto mb-3 opacity-50" />
                <p className="text-slate-500 text-sm">Navigation map</p>
                <p className="text-xs text-slate-600 mt-1">Google Maps integration — add VITE_GOOGLE_MAPS_KEY</p>
                <div className="mt-4 space-y-2 text-xs text-left max-w-xs">
                  <div className="flex justify-between p-2 bg-white/3 rounded-lg">
                    <span className="text-slate-500">Current position</span>
                    <span className="text-white">Floor 3, Kitchen</span>
                  </div>
                  <div className="flex justify-between p-2 bg-white/3 rounded-lg">
                    <span className="text-slate-500">Fire hydrant</span>
                    <span className="text-green-400">12m — west side</span>
                  </div>
                  <div className="flex justify-between p-2 bg-white/3 rounded-lg">
                    <span className="text-slate-500">Exit B</span>
                    <span className="text-green-400">35m — east corridor</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'history' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <p className="text-xs text-slate-500">Past assignments (last 30 days)</p>
              {[
                { title: 'Gas leak — Utility Room B1', type: 'gas_leak', date: '3 days ago', status: 'resolved', time: '18 min response' },
                { title: 'Kitchen fire drill — Floor 10', type: 'fire', date: '1 week ago', status: 'resolved', time: '8 min response' },
                { title: 'Medical assist — Room 2201', type: 'medical', date: '2 weeks ago', status: 'resolved', time: '5 min response' },
              ].map((h, i) => (
                <div key={i} className="card flex items-center gap-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${h.type === 'fire' ? 'bg-red-500/20 text-red-400' : h.type === 'medical' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}`}>
                    {h.type === 'fire' ? <Flame size={16} /> : h.type === 'medical' ? <Heart size={16} /> : <Shield size={16} />}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{h.title}</div>
                    <div className="text-xs text-slate-500">{h.date} · {h.time}</div>
                  </div>
                  <span className="badge-low">resolved</span>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
