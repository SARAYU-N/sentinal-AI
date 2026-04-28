import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, Users, Clock, Shield, Flame, Heart, Zap,
  Plus, Filter, ChevronRight, Radio, Send, Cpu, CheckCircle,
  TrendingUp, MapPin, Activity,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import MetricCard from '../components/dashboard/MetricCard';
import IncidentCard from '../components/common/IncidentCard';
import LiveFeed from '../components/dashboard/LiveFeed';
import IncidentMap from '../components/dashboard/IncidentMap';
import { useSocket } from '../context/SocketContext';
import { MOCK_INCIDENTS, MOCK_RESPONDERS, MOCK_SENSORS, MOCK_VENUE } from '../data/mockData';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const SENSOR_ICONS = { smoke: '💨', heat: '🌡️', gas: '☁️', motion: '👁️', flood: '💧', crowd_density: '👥' };

export default function AdminDashboard({ defaultTab = 'overview' }) {
  const navigate = useNavigate();
  const { liveIncidents } = useSocket();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [incidents, setIncidents] = useState(MOCK_INCIDENTS);
  const [showNewIncident, setShowNewIncident] = useState(false);
  const [newInc, setNewInc] = useState({ type: 'fire', title: '', description: '', floor: '', zone: '' });
  const [sensors] = useState(MOCK_SENSORS);
  const [elapsed, setElapsed] = useState({});

  // Merge live incidents from socket
  useEffect(() => {
    if (liveIncidents.length > 0) {
      setIncidents(prev => {
        const ids = new Set(prev.map(i => i._id));
        const newOnes = liveIncidents.filter(i => !ids.has(i._id));
        return [...newOnes, ...prev];
      });
    }
  }, [liveIncidents]);

  // Elapsed timers
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const newElapsed = {};
      incidents.forEach(inc => {
        if (!['resolved', 'false_alarm'].includes(inc.status)) {
          const diff = Math.floor((now - new Date(inc.createdAt).getTime()) / 1000);
          const m = Math.floor(diff / 60);
          const s = diff % 60;
          newElapsed[inc._id] = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
      });
      setElapsed(newElapsed);
    }, 1000);
    return () => clearInterval(timer);
  }, [incidents]);

  const active = incidents.filter(i => !['resolved', 'false_alarm'].includes(i.status));
  const critical = incidents.filter(i => i.severity === 'critical' && !['resolved', 'false_alarm'].includes(i.status));
  const totalAffected = active.reduce((s, i) => s + (i.affectedPeople || 0), 0);
  const avgConfidence = Math.round(active.reduce((s, i) => s + (i.aiVerification?.confidence || 0), 0) / (active.length || 1));

  const updateStatus = (incidentId, status) => {
    setIncidents(prev => prev.map(i => i._id === incidentId ? { ...i, status } : i));
    toast.success(`Incident marked as ${status}`);
  };

  const handleNewIncident = () => {
    if (!newInc.title) return toast.error('Title required');
    const incident = {
      _id: `inc-${Date.now()}`,
      incidentId: `INC-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      type: newInc.type,
      severity: 'high',
      status: 'confirmed',
      title: newInc.title,
      description: newInc.description,
      location: { floor: parseInt(newInc.floor) || 1, zone: newInc.zone },
      affectedPeople: 0,
      aiVerification: { confidence: 75, reasoning: 'Manually triggered incident' },
      sources: [{ type: 'manual' }],
      timeline: [{ event: 'Incident manually triggered', timestamp: new Date(), actorName: 'Admin' }],
      createdAt: new Date(),
    };
    setIncidents(prev => [incident, ...prev]);
    setShowNewIncident(false);
    setNewInc({ type: 'fire', title: '', description: '', floor: '', zone: '' });
    toast.success('Incident created and dispatching...');
  };

  const TABS = ['overview', 'incidents', 'sensors', 'responders'];

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Crisis Command Center" />

        {/* Critical Banner */}
        <AnimatePresence>
          {critical.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-red-500/10 border-b border-red-500/20 px-6 py-3 overflow-hidden"
            >
              <div className="flex items-center gap-3 max-w-full">
                <AlertTriangle size={16} className="text-red-400 animate-pulse flex-shrink-0" />
                <span className="text-sm font-semibold text-red-400">
                  {critical.length} CRITICAL INCIDENT{critical.length > 1 ? 'S' : ''} ACTIVE:
                </span>
                <div className="flex gap-2 overflow-x-auto">
                  {critical.map(inc => (
                    <button
                      key={inc._id}
                      onClick={() => navigate(`/incidents/${inc._id}`)}
                      className="text-xs text-red-300 bg-red-500/20 border border-red-500/30 rounded-full px-3 py-1 flex-shrink-0 hover:bg-red-500/30 transition-colors"
                    >
                      {inc.title}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="p-6 space-y-6">
          {/* Tabs */}
          <div className="flex items-center justify-between">
            <div className="flex gap-1 bg-crisis-800 rounded-xl p-1">
              {TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                    activeTab === tab ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowNewIncident(true)}
              className="btn-danger"
            >
              <Plus size={15} />
              New Incident
            </button>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {/* Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Active Incidents"
                  value={active.length}
                  icon={AlertTriangle}
                  color="red"
                  pulse={active.length > 0}
                  trend={12}
                  trendLabel="vs yesterday"
                />
                <MetricCard
                  title="People Affected"
                  value={totalAffected}
                  icon={Users}
                  color="amber"
                />
                <MetricCard
                  title="Responders Active"
                  value={MOCK_RESPONDERS.filter(r => r.status !== 'available').length}
                  unit={`/ ${MOCK_RESPONDERS.length}`}
                  icon={Radio}
                  color="blue"
                />
                <MetricCard
                  title="AI Confidence"
                  value={`${avgConfidence}%`}
                  icon={Cpu}
                  color="green"
                  subtitle="Avg verification score"
                />
              </div>

              {/* Main Grid */}
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Map */}
                <div className="lg:col-span-2">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                      <MapPin size={14} className="text-blue-400" /> Live Incident Map
                    </h2>
                    <span className="text-xs text-slate-500">{active.length} active incidents</span>
                  </div>
                  <IncidentMap incidents={incidents} responders={MOCK_RESPONDERS} className="h-72" />
                </div>

                {/* Live Feed */}
                <div className="card h-80 flex flex-col">
                  <LiveFeed maxItems={15} className="flex-1" />
                </div>
              </div>

              {/* Active Incidents List */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Activity size={14} className="text-red-400" /> Active Incidents
                  </h2>
                  <button onClick={() => setActiveTab('incidents')} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                    View all <ChevronRight size={12} />
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {active.map(inc => (
                    <div key={inc._id} className="relative">
                      {elapsed[inc._id] && (
                        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 text-xs text-slate-500 bg-crisis-900 rounded-lg px-2 py-1">
                          <Clock size={10} />
                          <span className="font-mono">{elapsed[inc._id]}</span>
                        </div>
                      )}
                      <IncidentCard
                        incident={inc}
                        onClick={() => navigate(`/incidents/${inc._id}`)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Sensor Status */}
              <div>
                <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Zap size={14} className="text-amber-400" /> IoT Sensor Grid
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {sensors.map(s => (
                    <div
                      key={s._id}
                      className={`card text-center border ${
                        s.status === 'critical' ? 'border-red-500/40 bg-red-500/5' :
                        s.status === 'warning' ? 'border-amber-500/40 bg-amber-500/5' :
                        'border-white/5'
                      }`}
                    >
                      <div className="text-2xl mb-2">{SENSOR_ICONS[s.type] || '📡'}</div>
                      <div className="text-xs font-semibold text-white capitalize">{s.type.replace('_', ' ')}</div>
                      <div className={`text-sm font-bold mt-1 ${
                        s.status === 'critical' ? 'text-red-400' :
                        s.status === 'warning' ? 'text-amber-400' : 'text-green-400'
                      }`}>
                        {s.currentValue}{s.unit}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">Floor {s.location.floor}</div>
                      <div className={`text-xs mt-1 font-medium ${
                        s.status === 'critical' ? 'text-red-400' :
                        s.status === 'warning' ? 'text-amber-400' : 'text-green-400'
                      }`}>
                        {s.status.toUpperCase()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* INCIDENTS TAB */}
          {activeTab === 'incidents' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-xs">
                  <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <select className="input-field pl-9 pr-4 appearance-none">
                    <option value="">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="responding">Responding</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <div className="space-y-3">
                {incidents.map(inc => (
                  <div key={inc._id} className="flex items-start gap-3">
                    <div className="flex-1">
                      <IncidentCard incident={inc} onClick={() => navigate(`/incidents/${inc._id}`)} />
                    </div>
                    {!['resolved', 'false_alarm'].includes(inc.status) && (
                      <div className="flex flex-col gap-2 flex-shrink-0 pt-1">
                        <button onClick={() => updateStatus(inc._id, 'resolved')} className="text-xs bg-green-500/20 border border-green-500/30 text-green-400 rounded-lg px-2 py-1 hover:bg-green-500/30 flex items-center gap-1">
                          <CheckCircle size={10} /> Resolve
                        </button>
                        <button onClick={() => navigate(`/incidents/${inc._id}`)} className="text-xs bg-blue-500/20 border border-blue-500/30 text-blue-400 rounded-lg px-2 py-1 hover:bg-blue-500/30">
                          View
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* SENSORS TAB */}
          {activeTab === 'sensors' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sensors.map(s => (
                  <div
                    key={s._id}
                    className={`card border ${
                      s.status === 'critical' ? 'border-red-500/40 neon-border-red' :
                      s.status === 'warning' ? 'border-amber-500/40' : 'border-white/5'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{SENSOR_ICONS[s.type] || '📡'}</div>
                        <div>
                          <div className="text-sm font-semibold text-white capitalize">{s.type.replace('_', ' ')}</div>
                          <div className="text-xs text-slate-500">{s.sensorId}</div>
                        </div>
                      </div>
                      <span className={`badge-${s.status === 'normal' ? 'low' : s.status === 'warning' ? 'medium' : 'critical'}`}>
                        {s.status}
                      </span>
                    </div>
                    <div className="text-center py-2">
                      <div className={`text-3xl font-black ${
                        s.status === 'critical' ? 'text-red-400' :
                        s.status === 'warning' ? 'text-amber-400' : 'text-green-400'
                      }`}>{s.currentValue}<span className="text-sm ml-1">{s.unit}</span></div>
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>0</span>
                        <span>Warning: {s.threshold.warning}</span>
                        <span>Critical: {s.threshold.critical}</span>
                      </div>
                      <div className="h-2 bg-crisis-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((s.currentValue / (s.threshold.critical * 1.3)) * 100, 100)}%` }}
                          transition={{ duration: 0.8 }}
                          className={`h-full rounded-full ${
                            s.status === 'critical' ? 'bg-red-500' :
                            s.status === 'warning' ? 'bg-amber-500' : 'bg-green-500'
                          }`}
                        />
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 mt-2">
                      Floor {s.location.floor} · {s.location.zone}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* RESPONDERS TAB */}
          {activeTab === 'responders' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {['available', 'responding', 'on_scene', 'off_duty'].map(status => (
                  <div key={status} className="card text-center">
                    <div className={`text-2xl font-bold ${status === 'available' ? 'text-green-400' : status === 'on_scene' ? 'text-red-400' : status === 'responding' ? 'text-amber-400' : 'text-slate-500'}`}>
                      {MOCK_RESPONDERS.filter(r => r.status === status).length}
                    </div>
                    <div className="text-xs text-slate-500 capitalize mt-1">{status.replace('_', ' ')}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {MOCK_RESPONDERS.map(r => (
                  <div key={r._id} className="card flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      r.type === 'fire_fighter' ? 'bg-red-500/20 text-red-400' :
                      r.type === 'police' ? 'bg-blue-500/20 text-blue-400' :
                      r.type === 'paramedic' ? 'bg-green-500/20 text-green-400' :
                      'bg-slate-500/20 text-slate-400'
                    }`}>
                      {r.type === 'fire_fighter' ? <Flame size={18} /> :
                       r.type === 'paramedic' ? <Heart size={18} /> :
                       <Shield size={18} />}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-white">{r.name}</div>
                      <div className="text-xs text-slate-500">{r.unit} · {r.type.replace('_', ' ')}</div>
                    </div>
                    <div className="text-right">
                      <span className={`badge-${r.status === 'available' ? 'low' : r.status === 'on_scene' ? 'critical' : 'medium'}`}>
                        {r.status?.replace('_', ' ')}
                      </span>
                      {r.eta > 0 && <div className="text-xs text-slate-500 mt-1">ETA: {r.eta} min</div>}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* New Incident Modal */}
      <AnimatePresence>
        {showNewIncident && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={e => e.target === e.currentTarget && setShowNewIncident(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass rounded-3xl border border-white/10 p-6 w-full max-w-md shadow-2xl"
            >
              <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <AlertTriangle className="text-red-400" size={18} />
                Trigger New Incident
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Incident Type</label>
                  <select className="input-field" value={newInc.type} onChange={e => setNewInc(p => ({ ...p, type: e.target.value }))}>
                    {['fire', 'medical', 'violence', 'flood', 'gas_leak', 'stampede', 'structural', 'security_threat'].map(t => (
                      <option key={t} value={t}>{t.replace('_', ' ').toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Title *</label>
                  <input className="input-field" placeholder="Brief incident title" value={newInc.title} onChange={e => setNewInc(p => ({ ...p, title: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Description</label>
                  <textarea className="input-field h-20 resize-none" placeholder="What happened?" value={newInc.description} onChange={e => setNewInc(p => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block">Floor</label>
                    <input className="input-field" type="number" placeholder="3" value={newInc.floor} onChange={e => setNewInc(p => ({ ...p, floor: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block">Zone</label>
                    <input className="input-field" placeholder="Kitchen" value={newInc.zone} onChange={e => setNewInc(p => ({ ...p, zone: e.target.value }))} />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowNewIncident(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
                  <button onClick={handleNewIncident} className="btn-danger flex-1 justify-center">
                    <Zap size={14} /> Trigger Alert
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
