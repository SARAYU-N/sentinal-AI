import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Heart, Shield, Users, Cpu, Radio, AlertCircle, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useSocket } from '../../context/SocketContext';
import { MOCK_MESSAGES } from '../../data/mockData';

const ROLE_COLORS = {
  admin: 'text-blue-400',
  staff: 'text-green-400',
  responder: 'text-amber-400',
  guest: 'text-slate-300',
  system: 'text-purple-400',
  security: 'text-red-400',
};

const TYPE_ICONS = {
  system: Cpu,
  sos: AlertCircle,
  status_update: CheckCircle,
  text: Radio,
};

export default function LiveFeed({ incidentId, maxItems = 20, className = '' }) {
  const { liveMessages } = useSocket();
  const bottomRef = useRef(null);

  const messages = liveMessages.length > 0
    ? liveMessages.slice(-maxItems)
    : MOCK_MESSAGES.slice(-maxItems);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <span className="status-dot critical" />
          Live Command Feed
        </h3>
        <span className="text-xs text-slate-500">{messages.length} events</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            const Icon = TYPE_ICONS[msg.type] || Radio;
            const roleColor = ROLE_COLORS[msg.senderRole] || 'text-slate-400';
            const isEmergency = msg.type === 'sos' || msg.isEmergency;

            return (
              <motion.div
                key={msg._id || idx}
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-2.5 p-2.5 rounded-xl border transition-all ${
                  isEmergency
                    ? 'bg-red-500/10 border-red-500/20'
                    : msg.senderRole === 'system'
                    ? 'bg-purple-500/5 border-purple-500/10'
                    : 'bg-white/3 border-white/5'
                }`}
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  isEmergency ? 'bg-red-500/20' : 'bg-white/5'
                }`}>
                  <Icon size={12} className={isEmergency ? 'text-red-400' : roleColor} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-semibold ${roleColor}`}>{msg.senderName}</span>
                    <span className="text-xs text-slate-600">·</span>
                    <span className="text-xs text-slate-600 capitalize">{msg.senderRole}</span>
                    {isEmergency && (
                      <span className="text-xs bg-red-500/20 text-red-400 px-1.5 rounded-full font-medium">SOS</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{msg.content}</p>
                  <span className="text-xs text-slate-600 mt-0.5 block">
                    {formatDistanceToNow(new Date(msg.createdAt || Date.now()), { addSuffix: true })}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
