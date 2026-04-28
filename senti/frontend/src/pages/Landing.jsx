import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Shield, Radio, BarChart3, Map, Cpu, ArrowRight, ChevronDown,
  Flame, Heart, AlertTriangle, Users, CheckCircle, Clock, Globe,
} from 'lucide-react';

const FEATURES = [
  { icon: Cpu, title: 'AI Verification Engine', desc: 'Gemini-powered cross-source analysis confirms incidents before escalation. 94%+ accuracy.', color: 'blue' },
  { icon: Radio, title: 'Smart Dispatch', desc: 'Instantly finds nearest fire, police, ambulance. Calculates optimal routes and ETAs.', color: 'red' },
  { icon: Map, title: 'Real-time Crisis Map', desc: 'Live incident heatmaps, responder tracking, evacuation routes on an intelligent venue map.', color: 'green' },
  { icon: Shield, title: 'Multi-source Detection', desc: 'IoT sensors, CCTV anomalies, panic buttons, SMS keywords — all unified into one signal.', color: 'amber' },
  { icon: BarChart3, title: 'Predictive Analytics', desc: 'BigQuery-powered risk scoring. Identify high-risk zones before incidents occur.', color: 'purple' },
  { icon: Globe, title: 'Multilingual Alerts', desc: 'Emergency notifications in 10+ languages. Every guest informed, no one left behind.', color: 'blue' },
];

const STATS = [
  { value: '94%', label: 'AI Verification Accuracy' },
  { value: '< 30s', label: 'Average Detection Time' },
  { value: '3x', label: 'Faster Emergency Response' },
  { value: '10+', label: 'Crisis Types Covered' },
];

const INCIDENT_TYPES = [
  { type: 'fire', label: 'Fire', icon: '🔥', color: 'from-red-500/20 to-red-600/5 border-red-500/30' },
  { type: 'medical', label: 'Medical', icon: '🚑', color: 'from-green-500/20 to-green-600/5 border-green-500/30' },
  { type: 'violence', label: 'Violence', icon: '🛡️', color: 'from-amber-500/20 to-amber-600/5 border-amber-500/30' },
  { type: 'flood', label: 'Flood', icon: '💧', color: 'from-blue-500/20 to-blue-600/5 border-blue-500/30' },
  { type: 'gas_leak', label: 'Gas Leak', icon: '☁️', color: 'from-yellow-500/20 to-yellow-600/5 border-yellow-500/30' },
  { type: 'stampede', label: 'Stampede', icon: '👥', color: 'from-orange-500/20 to-orange-600/5 border-orange-500/30' },
];

const DEMO_ROLES = [
  { role: 'admin', label: 'Admin View', desc: 'Command center', icon: Shield, color: 'blue' },
  { role: 'staff', label: 'Staff View', desc: 'Operations panel', icon: Users, color: 'green' },
  { role: 'guest', label: 'Guest View', desc: 'Safety portal', icon: Heart, color: 'purple' },
  { role: 'responder', label: 'Responder', desc: 'Field dashboard', icon: Radio, color: 'amber' },
];

const colorMap = {
  blue: 'bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-blue-500/20',
  red: 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20',
  green: 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/20',
  amber: 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20',
  purple: 'bg-purple-500/10 border-purple-500/20 text-purple-400 hover:bg-purple-500/20',
};

export default function Landing() {
  const navigate = useNavigate();
  const [currentAlert, setCurrentAlert] = useState(0);
  const [ticker, setTicker] = useState(0);

  const alerts = [
    '🔥 Kitchen fire confirmed — Floor 3 — 94% AI confidence',
    '🚑 Medical emergency — Room 1507 — Ambulance dispatched',
    '⚠️ Crowd surge — Grand Ballroom — 720/750 capacity',
    '📡 CCTV anomaly detected — Main entrance — Reviewing',
  ];

  useEffect(() => {
    const t = setInterval(() => setCurrentAlert(a => (a + 1) % alerts.length), 3000);
    const t2 = setInterval(() => setTicker(n => n + 1), 1000);
    return () => { clearInterval(t); clearInterval(t2); };
  }, []);

  return (
    <div className="min-h-screen bg-crisis-900 text-white overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">CrisisGrid AI</div>
              <div className="text-[10px] text-slate-500 tracking-widest uppercase">Emergency Response</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/login')} className="btn-ghost text-sm">Sign In</button>
            <button onClick={() => navigate('/login')} className="btn-primary text-sm">
              Launch Demo <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </nav>

      {/* Live alert ticker */}
      <div className="fixed top-16 left-0 right-0 z-40 bg-red-500/90 backdrop-blur-sm border-b border-red-600/50">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center gap-3">
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="status-dot critical" />
            <span className="text-xs font-bold text-white tracking-wider uppercase">Live</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentAlert}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="text-sm text-white font-medium"
              >
                {alerts[currentAlert]}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="text-xs text-red-200 tabular-nums flex-shrink-0">
            {String(Math.floor(ticker / 3600)).padStart(2, '0')}:
            {String(Math.floor((ticker % 3600) / 60)).padStart(2, '0')}:
            {String(ticker % 60).padStart(2, '0')} elapsed
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="pt-40 pb-24 px-6 relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
          <div className="absolute inset-0 map-grid opacity-30" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-4 py-2 mb-8">
              <span className="status-dot critical" />
              <span className="text-sm font-semibold text-red-400">Google Hackathon 2026 — Crisis Response AI</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-tight mb-6">
              <span className="text-white">Saving </span>
              <span className="gradient-text-red">Minutes</span>
              <span className="text-white">.</span>
              <br />
              <span className="text-white">Saving </span>
              <span className="gradient-text">Lives</span>
              <span className="text-white">.</span>
            </h1>

            <p className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto mb-10">
              AI-powered emergency response platform for hotels, airports, stadiums & convention centers.
              Detects crises in seconds. Dispatches responders in under a minute.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate('/login')}
                className="btn-danger text-base px-8 py-4 shadow-xl shadow-red-500/20"
              >
                <Zap size={18} />
                Launch Command Center
              </button>
              <button
                onClick={() => document.getElementById('demo').scrollIntoView({ behavior: 'smooth' })}
                className="btn-ghost text-base px-8 py-4"
              >
                <Users size={18} />
                View Demo Roles
              </button>
            </div>
          </motion.div>

          {/* Hero Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-16 relative"
          >
            <div className="glass rounded-3xl border border-white/8 p-1 shadow-2xl shadow-black/50">
              <div className="bg-crisis-800 rounded-2xl p-6">
                {/* Mock dashboard */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <div className="flex-1 bg-crisis-700 rounded-lg h-6 flex items-center px-3">
                    <span className="text-xs text-slate-500">app.crisisgrid.ai/admin — CrisisGrid Command Center</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-red-500/20 border border-red-500/30 rounded-full px-2.5 py-1">
                    <span className="status-dot critical" />
                    <span className="text-xs font-bold text-red-400">3 ACTIVE</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3 mb-4">
                  {[
                    { label: 'Active Incidents', value: '3', color: 'text-red-400' },
                    { label: 'People Affected', value: '809', color: 'text-amber-400' },
                    { label: 'Responders On Scene', value: '5', color: 'text-blue-400' },
                    { label: 'AI Confidence', value: '94%', color: 'text-green-400' },
                  ].map((m, i) => (
                    <div key={i} className="bg-crisis-900 rounded-xl p-3 border border-white/5">
                      <div className="text-xs text-slate-500 mb-1">{m.label}</div>
                      <div className={`text-2xl font-bold ${m.color}`}>{m.value}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2 bg-crisis-900 rounded-xl border border-white/5 h-32 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 map-grid opacity-50" />
                    <div className="absolute top-4 left-4 text-xs text-slate-600 font-medium">INCIDENT MAP</div>
                    {/* Mock incident dots */}
                    <div className="absolute top-8 left-16 w-4 h-4 rounded-full bg-red-500 animate-ping opacity-60" />
                    <div className="absolute top-8 left-16 w-3 h-3 rounded-full bg-red-500" />
                    <div className="absolute top-14 right-16 w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                    <div className="absolute bottom-8 left-24 w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
                    <div className="absolute inset-0 flex items-center justify-center text-slate-700 text-xs">Grand Horizon Hotel</div>
                  </div>
                  <div className="bg-crisis-900 rounded-xl border border-white/5 h-32 p-3 overflow-hidden">
                    <div className="text-xs text-slate-500 mb-2">LIVE FEED</div>
                    <div className="space-y-1.5">
                      {['🔥 Fire: Floor 3 Kitchen', '🚑 Medical: Room 1507', '⚠️ Crowd: Ballroom', '🤖 AI: 94% fire confidence'].map((item, i) => (
                        <motion.div
                          key={i}
                          initial={{ x: -20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: i * 0.2 + 0.5 }}
                          className="text-xs text-slate-400 bg-white/3 rounded px-2 py-1"
                        >
                          {item}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badges */}
            <motion.div
              animate={{ y: [-4, 4, -4] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-6 -left-6 glass border border-red-500/30 rounded-2xl px-4 py-3 hidden md:block"
            >
              <div className="flex items-center gap-2">
                <Flame className="text-red-400" size={16} />
                <div>
                  <div className="text-xs font-bold text-white">Fire Detected</div>
                  <div className="text-xs text-red-400">AI: 94% confident</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [4, -4, 4] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -bottom-6 -right-6 glass border border-green-500/30 rounded-2xl px-4 py-3 hidden md:block"
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="text-green-400" size={16} />
                <div>
                  <div className="text-xs font-bold text-white">Dispatched</div>
                  <div className="text-xs text-green-400">ETA: 4 minutes</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl font-black gradient-text-red mb-2">{stat.value}</div>
                <div className="text-sm text-slate-500">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Built for Real Emergencies</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">Every feature engineered for the critical moment when seconds matter.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`card border ${colorMap[f.color].split(' ').filter(c => c.startsWith('border')).join(' ')} hover:border-opacity-50 transition-all group`}
              >
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${colorMap[f.color]}`}>
                  <f.icon size={20} />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Crisis Types */}
      <section className="py-16 px-6 bg-crisis-800/30">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl font-black text-white mb-3">Handles Every Crisis Type</h2>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {INCIDENT_TYPES.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={`bg-gradient-to-b ${t.color} border rounded-2xl p-4 text-center group hover:scale-105 transition-transform cursor-default`}
              >
                <div className="text-3xl mb-2">{t.icon}</div>
                <div className="text-sm font-semibold text-white">{t.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Roles */}
      <section id="demo" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Try the Live Demo</h2>
            <p className="text-slate-400 text-lg">Experience CrisisGrid from every angle — admin, staff, guest, and responder.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DEMO_ROLES.map(({ role, label, desc, icon: Icon, color }, i) => (
              <motion.button
                key={role}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.03, y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/login', { state: { role } })}
                className={`card border text-left group transition-all ${colorMap[color]}`}
              >
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 ${colorMap[color]}`}>
                  <Icon size={22} />
                </div>
                <div className="text-base font-bold text-white mb-1">{label}</div>
                <div className="text-sm text-slate-500">{desc}</div>
                <div className="flex items-center gap-1 mt-4 text-xs font-semibold" style={{ color: 'inherit' }}>
                  Enter Dashboard <ArrowRight size={12} />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Google Tech Badge */}
      <section className="py-16 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-slate-600 text-sm mb-6 uppercase tracking-wider">Powered by Google Technology</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            {['Gemini AI', 'Google Maps', 'Firebase', 'Cloud Run', 'BigQuery', 'Earth Engine'].map((tech, i) => (
              <div key={i} className="glass border border-white/8 rounded-xl px-5 py-2.5 text-sm text-slate-400 font-medium">
                <span className="text-blue-400 mr-1">G</span>{tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center text-slate-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
            <Zap size={12} className="text-white" />
          </div>
          <span className="font-bold text-slate-400">CrisisGrid AI</span>
        </div>
        <p>Built for Google Hackathon 2026 · Saving Minutes. Saving Lives.</p>
      </footer>
    </div>
  );
}
