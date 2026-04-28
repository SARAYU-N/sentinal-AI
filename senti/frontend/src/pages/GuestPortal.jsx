import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, MessageCircle, MapPin, Bell, Send, Mic,
  Navigation, ArrowUp, ChevronDown, X, CheckCircle, Phone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { MOCK_ALERTS } from '../data/mockData';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const EVACUATION_ROUTES = [
  { id: 1, name: 'Primary Exit A', desc: 'Main lobby → Harbor Blvd exit', floors: 'All floors via Main Stairwell', icon: '🚪', safe: true },
  { id: 2, name: 'Emergency Stairwell B', desc: 'East side — all floors', floors: 'Floors 1-24', icon: '🪜', safe: true },
  { id: 3, name: 'DO NOT USE: Elevators', desc: 'Elevators are disabled during emergency', floors: 'All', icon: '🚫', safe: false },
  { id: 4, name: 'Roof Helipad', desc: 'Last resort — top floor only', floors: 'Floor 24 only', icon: '🚁', safe: true },
];

const QUICK_MESSAGES = [
  'I need help — medical emergency',
  'I can smell smoke',
  'I am trapped on this floor',
  'I need evacuation assistance',
  'I have children with me',
];

export default function GuestPortal() {
  const { user } = useAuth();
  const { emit, liveAlerts } = useSocket();
  const [sosActive, setSosActive] = useState(false);
  const [sosHeld, setSosHeld] = useState(false);
  const [sosProgress, setSosProgress] = useState(0);
  const [tab, setTab] = useState('dashboard');
  const [message, setMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { id: 1, from: 'staff', name: 'Hotel Emergency Team', text: 'This is the hotel emergency line. How can we help you?', time: new Date(Date.now() - 2 * 60000) },
    { id: 2, from: 'system', name: 'CrisisGrid AI', text: '🔥 FIRE ALERT: Fire detected on Floor 3. Please evacuate using stairwells. Do NOT use elevators.', time: new Date(Date.now() - 90000) },
  ]);
  const [location, setLocation] = useState({ floor: 8, room: '812' });
  const chatEndRef = useRef(null);
  const holdTimerRef = useRef(null);
  const alerts = liveAlerts.length > 0 ? liveAlerts : MOCK_ALERTS;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const startSOS = () => {
    setSosHeld(true);
    setSosProgress(0);
    let progress = 0;
    holdTimerRef.current = setInterval(() => {
      progress += 3.33;
      setSosProgress(Math.min(progress, 100));
      if (progress >= 100) {
        clearInterval(holdTimerRef.current);
        triggerSOS();
      }
    }, 100);
  };

  const cancelSOS = () => {
    clearInterval(holdTimerRef.current);
    setSosHeld(false);
    setSosProgress(0);
  };

  const triggerSOS = () => {
    setSosHeld(false);
    setSosProgress(0);
    setSosActive(true);
    emit('sos_trigger', {
      userId: user?._id,
      userName: user?.name,
      venueId: user?.venueId || 'demo-venue',
      location,
      timestamp: new Date(),
    });
    setChatMessages(prev => [...prev, {
      id: Date.now(),
      from: 'system',
      name: 'CrisisGrid AI',
      text: `🆘 SOS ACTIVATED by ${user?.name}. Location: Floor ${location.floor}, Room ${location.room}. Emergency team has been notified. Help is on the way.`,
      time: new Date(),
    }]);
    toast.error('🆘 SOS Activated! Emergency team notified.');
    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        id: Date.now() + 1,
        from: 'staff',
        name: 'Emergency Coordinator',
        text: `We received your SOS, ${user?.name?.split(' ')[0]}! We see you're on Floor ${location.floor}. A team is heading to you now. Please stay where you are if safe, or move to Stairwell B.`,
        time: new Date(Date.now() + 15000),
      }]);
    }, 3000);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    const msg = { id: Date.now(), from: 'guest', name: user?.name || 'Guest', text: message, time: new Date() };
    setChatMessages(prev => [...prev, msg]);
    emit('send_message', { content: message, venueId: user?.venueId || 'demo-venue', channel: 'guest', senderName: user?.name, senderRole: 'guest', type: 'text' });
    setMessage('');
    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        id: Date.now() + 1,
        from: 'staff',
        name: 'Emergency Team',
        text: 'Message received. Our team is monitoring your status. Stay calm and follow evacuation instructions.',
        time: new Date(),
      }]);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-crisis-900 flex flex-col">
      {/* Guest Header */}
      <div className="glass border-b border-white/5 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
            <AlertTriangle size={16} className="text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">Guest Safety Portal</div>
            <div className="text-xs text-slate-500">Floor {location.floor} · Room {location.room}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {sosActive && (
            <div className="flex items-center gap-1.5 bg-red-500/20 border border-red-500/30 rounded-full px-3 py-1">
              <span className="status-dot critical" />
              <span className="text-xs text-red-400 font-bold">SOS ACTIVE</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 bg-crisis-800 border border-white/8 rounded-full px-3 py-1.5">
            <span className="status-dot online" />
            <span className="text-xs text-green-400">Safe</span>
          </div>
        </div>
      </div>

      {/* Active Alerts Banner */}
      {alerts.filter(a => a.isActive).length > 0 && (
        <div className="bg-red-500/15 border-b border-red-500/20 px-6 py-3">
          <div className="flex items-start gap-3">
            <Bell size={16} className="text-red-400 flex-shrink-0 mt-0.5 animate-pulse" />
            <div className="flex-1">
              <div className="text-sm font-semibold text-red-400">{alerts[0].title}</div>
              <div className="text-xs text-slate-400 mt-0.5">{alerts[0].message}</div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-0 border-b border-white/5">
        {[
          { id: 'dashboard', label: '🏠 Dashboard' },
          { id: 'chat', label: '💬 Help Chat' },
          { id: 'evacuation', label: '🚪 Evacuate' },
          { id: 'alerts', label: `🔔 Alerts (${alerts.filter(a => a.isActive).length})` },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-3 text-sm font-medium transition-all border-b-2 ${
              tab === t.id ? 'text-white border-red-500' : 'text-slate-500 border-transparent hover:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto">
        {/* DASHBOARD TAB */}
        {tab === 'dashboard' && (
          <div className="flex flex-col items-center py-10 px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 max-w-sm">
              <p className="text-slate-400 text-sm mb-1">You are at</p>
              <h2 className="text-2xl font-bold text-white">Grand Horizon Hotel</h2>
              <p className="text-slate-500 text-sm">Floor {location.floor} · Room {location.room} · San Francisco</p>
            </motion.div>

            {/* SOS Button */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="relative mb-8"
            >
              {/* Progress ring */}
              {sosHeld && (
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,45,85,0.2)" strokeWidth="8" />
                  <circle
                    cx="100" cy="100" r="90" fill="none"
                    stroke="#ff2d55" strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 90}`}
                    strokeDashoffset={`${2 * Math.PI * 90 * (1 - sosProgress / 100)}`}
                    style={{ transition: 'stroke-dashoffset 0.1s linear' }}
                  />
                </svg>
              )}

              <button
                className="sos-btn"
                onMouseDown={startSOS}
                onMouseUp={cancelSOS}
                onTouchStart={startSOS}
                onTouchEnd={cancelSOS}
                onMouseLeave={cancelSOS}
              >
                <AlertTriangle size={36} className="text-white mb-1" />
                <span className="text-white text-lg font-black">SOS</span>
                <span className="text-red-200 text-xs mt-0.5">
                  {sosHeld ? 'Hold...' : 'Hold 3s'}
                </span>
              </button>
            </motion.div>

            {sosActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-center max-w-xs"
              >
                <CheckCircle className="text-green-400 mx-auto mb-2" size={24} />
                <div className="text-sm font-bold text-white">SOS Transmitted!</div>
                <div className="text-xs text-slate-400 mt-1">Emergency team notified. Help is on the way.</div>
                <button onClick={() => setSosActive(false)} className="mt-3 text-xs text-slate-500 hover:text-slate-300">Dismiss</button>
              </motion.div>
            )}

            {/* Quick Actions */}
            <div className="w-full max-w-sm space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => setTab('chat')}
                  className="card border border-blue-500/20 text-center p-4 hover:bg-blue-500/10 transition-all"
                >
                  <MessageCircle className="text-blue-400 mx-auto mb-2" size={22} />
                  <div className="text-sm font-semibold text-white">Chat Help</div>
                  <div className="text-xs text-slate-500">Live support</div>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => setTab('evacuation')}
                  className="card border border-green-500/20 text-center p-4 hover:bg-green-500/10 transition-all"
                >
                  <Navigation className="text-green-400 mx-auto mb-2" size={22} />
                  <div className="text-sm font-semibold text-white">Exit Routes</div>
                  <div className="text-xs text-slate-500">Evacuate safely</div>
                </motion.button>
              </div>

              {/* Share location */}
              <div className="card border border-white/8">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-white flex items-center gap-2">
                    <MapPin size={14} className="text-red-400" /> Your Location
                  </span>
                  <button className="text-xs text-blue-400">Update</button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-500">Floor</label>
                    <select
                      className="input-field py-1.5 text-xs mt-1"
                      value={location.floor}
                      onChange={e => setLocation(l => ({ ...l, floor: e.target.value }))}
                    >
                      {Array.from({ length: 24 }, (_, i) => i + 1).map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500">Room</label>
                    <input
                      className="input-field py-1.5 text-xs mt-1"
                      value={location.room}
                      onChange={e => setLocation(l => ({ ...l, room: e.target.value }))}
                      placeholder="812"
                    />
                  </div>
                </div>
              </div>

              <a href="tel:911" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 font-semibold text-sm hover:bg-green-500/20 transition-all">
                <Phone size={16} /> Call 911 Emergency
              </a>
            </div>
          </div>
        )}

        {/* CHAT TAB */}
        {tab === 'chat' && (
          <div className="flex flex-col h-[calc(100vh-200px)]">
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.from === 'guest' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-xs rounded-2xl px-4 py-3 ${
                    msg.from === 'guest'
                      ? 'bg-blue-500 text-white rounded-br-sm'
                      : msg.from === 'system'
                      ? 'bg-red-500/20 border border-red-500/30 text-red-300 rounded-bl-sm'
                      : 'bg-crisis-700 border border-white/8 text-white rounded-bl-sm'
                  }`}>
                    {msg.from !== 'guest' && (
                      <div className={`text-xs font-semibold mb-1 ${msg.from === 'system' ? 'text-red-400' : 'text-blue-400'}`}>
                        {msg.name}
                      </div>
                    )}
                    <div className="text-sm leading-relaxed">{msg.text}</div>
                    <div className={`text-xs mt-1 ${msg.from === 'guest' ? 'text-blue-200' : 'text-slate-500'}`}>
                      {formatDistanceToNow(new Date(msg.time), { addSuffix: true })}
                    </div>
                  </div>
                </motion.div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Quick replies */}
            <div className="px-4 py-2 flex gap-2 overflow-x-auto border-t border-white/5">
              {QUICK_MESSAGES.map((qm, i) => (
                <button
                  key={i}
                  onClick={() => setMessage(qm)}
                  className="text-xs bg-crisis-800 border border-white/10 rounded-full px-3 py-1.5 text-slate-400 hover:text-white hover:border-white/20 flex-shrink-0 transition-all"
                >
                  {qm}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="px-4 py-4 border-t border-white/5 flex gap-2">
              <input
                className="input-field flex-1"
                placeholder="Type a message..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
              />
              <button onClick={sendMessage} className="btn-primary px-4">
                <Send size={14} />
              </button>
            </div>
          </div>
        )}

        {/* EVACUATION TAB */}
        {tab === 'evacuation' && (
          <div className="p-6 space-y-4 max-w-lg mx-auto">
            <div className="card border border-red-500/30 bg-red-500/5 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-red-400 flex-shrink-0 mt-0.5" size={18} />
                <div>
                  <div className="text-sm font-bold text-red-400">FIRE ALERT — Floor 3</div>
                  <div className="text-xs text-slate-400 mt-1">Use stairwells only. Do NOT use elevators. Move calmly.</div>
                </div>
              </div>
            </div>

            <h3 className="text-sm font-semibold text-white">Evacuation Routes from Floor {location.floor}</h3>

            {EVACUATION_ROUTES.map((route, i) => (
              <motion.div
                key={route.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`card border ${route.safe ? 'border-green-500/20 hover:border-green-500/40' : 'border-red-500/20 opacity-60'} transition-all`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{route.icon}</span>
                  <div className="flex-1">
                    <div className={`text-sm font-semibold ${route.safe ? 'text-white' : 'text-red-400'}`}>{route.name}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{route.desc}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{route.floors}</div>
                  </div>
                  {route.safe && <CheckCircle size={16} className="text-green-400 flex-shrink-0" />}
                </div>
              </motion.div>
            ))}

            <div className="card border border-blue-500/20 mt-4">
              <div className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <ArrowUp size={14} className="text-blue-400" />
                Your Floor Guidance
              </div>
              <div className="text-xs text-slate-400 leading-relaxed">
                From Floor <span className="text-white font-semibold">{location.floor}</span>, your nearest emergency exit is <span className="text-green-400 font-semibold">Stairwell B (East side)</span>.
                Head toward the east corridor and follow the green emergency signs. Assembly point is at the Harbor Boulevard entrance.
              </div>
            </div>
          </div>
        )}

        {/* ALERTS TAB */}
        {tab === 'alerts' && (
          <div className="p-6 space-y-3 max-w-lg mx-auto">
            {alerts.map((alert, i) => (
              <motion.div
                key={alert._id || i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`card border ${
                  alert.type === 'emergency' ? 'border-red-500/30 bg-red-500/5' :
                  alert.type === 'warning' ? 'border-amber-500/30 bg-amber-500/5' :
                  'border-green-500/30 bg-green-500/5'
                }`}
              >
                <div className="text-sm font-bold text-white mb-1">{alert.title}</div>
                <div className="text-xs text-slate-300 leading-relaxed">{alert.message}</div>
                <div className="text-xs text-slate-600 mt-2">
                  {formatDistanceToNow(new Date(alert.createdAt || Date.now()), { addSuffix: true })}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
