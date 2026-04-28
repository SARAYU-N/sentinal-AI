import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, Eye, EyeOff, Shield, Users, Heart, Radio, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DEMO_CARDS = [
  { role: 'admin', label: 'Admin', subtitle: 'Command Center', icon: Shield, color: 'from-blue-500 to-blue-600', border: 'border-blue-500/30 hover:border-blue-500/60', email: 'admin@crisisgrid.demo' },
  { role: 'staff', label: 'Staff', subtitle: 'Operations Panel', icon: Users, color: 'from-green-500 to-green-600', border: 'border-green-500/30 hover:border-green-500/60', email: 'staff@crisisgrid.demo' },
  { role: 'guest', label: 'Guest', subtitle: 'Safety Portal', icon: Heart, color: 'from-purple-500 to-purple-600', border: 'border-purple-500/30 hover:border-purple-500/60', email: 'guest@crisisgrid.demo' },
  { role: 'responder', label: 'Responder', subtitle: 'Field Dashboard', icon: Radio, color: 'from-amber-500 to-amber-600', border: 'border-amber-500/30 hover:border-amber-500/60', email: 'responder@crisisgrid.demo' },
];

const ROLE_ROUTES = { admin: '/admin', staff: '/staff', guest: '/guest', responder: '/responder' };

export default function Login() {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);

  useEffect(() => {
    if (location.state?.role) {
      handleDemoLogin(location.state.role);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(ROLE_ROUTES[user.role] || '/admin');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setDemoLoading(role);
    try {
      const user = await demoLogin(role);
      navigate(ROLE_ROUTES[role] || '/admin');
    } catch (err) {
      toast.error('Demo login failed');
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-crisis-900 flex overflow-hidden">
      {/* Left Panel */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-crisis-800 to-crisis-900" />
        <div className="absolute inset-0 map-grid opacity-20" />
        <div className="absolute top-1/4 left-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="relative">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30">
              <Zap size={20} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-white text-base">CrisisGrid AI</div>
              <div className="text-xs text-slate-500 tracking-widest uppercase">Emergency Response</div>
            </div>
          </Link>
        </div>

        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-4xl font-black text-white leading-tight mb-4">
              When every second<br />
              <span className="gradient-text-red">counts most</span>
            </h2>
            <p className="text-slate-400 leading-relaxed mb-8">
              CrisisGrid AI detects emergencies in seconds, verifies them with AI, and coordinates every responder — automatically.
            </p>

            {/* Live incident preview */}
            <div className="space-y-3">
              {[
                { icon: '🔥', text: 'Kitchen fire confirmed — Floor 3', badge: 'CRITICAL', badgeColor: 'bg-red-500/20 text-red-400' },
                { icon: '🚑', text: 'Medical emergency — Room 1507', badge: 'DISPATCHED', badgeColor: 'bg-blue-500/20 text-blue-400' },
                { icon: '🤖', text: 'AI Verification: 94% confidence', badge: 'AI', badgeColor: 'bg-purple-500/20 text-purple-400' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.15 }}
                  className="flex items-center gap-3 glass border border-white/8 rounded-xl px-4 py-3"
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-sm text-slate-300 flex-1">{item.text}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${item.badgeColor}`}>{item.badge}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="relative text-xs text-slate-600">
          © 2026 CrisisGrid AI · Google Hackathon
        </div>
      </motion.div>

      {/* Right Panel */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="flex-1 flex flex-col items-center justify-center px-6 py-12"
      >
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-bold text-white">CrisisGrid AI</span>
          </div>

          <h2 className="text-2xl font-black text-white mb-1">
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-slate-500 text-sm mb-8">Sign in to your emergency command center</p>

          {/* Demo quick access */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_CARDS.map(({ role, label, subtitle, icon: Icon, color, border }) => (
                <motion.button
                  key={role}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleDemoLogin(role)}
                  disabled={demoLoading === role}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border ${border} bg-white/3 transition-all text-left disabled:opacity-60`}
                >
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0`}>
                    {demoLoading === role
                      ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <Icon size={14} className="text-white" />
                    }
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">{label}</div>
                    <div className="text-xs text-slate-500">{subtitle}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-white/8" />
            <span className="text-xs text-slate-600">or sign in with email</span>
            <div className="flex-1 h-px bg-white/8" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-xs font-medium text-slate-400 mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Alex Morgan"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1.5 block">Email Address</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  className="input-field pl-9"
                  placeholder="admin@crisisgrid.demo"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pl-9 pr-10"
                  placeholder="demo123456"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base"
            >
              {loading
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</>
                : <><Zap size={16} /> {mode === 'login' ? 'Sign In' : 'Create Account'}</>
              }
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => setMode(m => m === 'login' ? 'register' : 'login')}
              className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              {mode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </p>

          <div className="mt-6 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <div className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-400/80">
                Demo mode: click any role above for instant access. No backend required.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
