import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Heart, Shield, Droplets, Wind, Users, Building, HelpCircle, AlertTriangle, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const TYPE_CONFIG = {
  fire: { icon: Flame, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Fire' },
  medical: { icon: Heart, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', label: 'Medical' },
  violence: { icon: Shield, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Violence' },
  flood: { icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', label: 'Flood' },
  gas_leak: { icon: Wind, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', label: 'Gas Leak' },
  stampede: { icon: Users, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Stampede' },
  structural: { icon: Building, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', label: 'Structural' },
  security_threat: { icon: Shield, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Security' },
  unknown: { icon: HelpCircle, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20', label: 'Unknown' },
};

const STATUS_BADGES = {
  detected: 'bg-slate-500/20 text-slate-400',
  verifying: 'bg-yellow-500/20 text-yellow-400',
  confirmed: 'bg-red-500/20 text-red-400',
  dispatched: 'bg-blue-500/20 text-blue-400',
  responding: 'bg-amber-500/20 text-amber-400',
  contained: 'bg-green-500/20 text-green-400',
  resolved: 'bg-green-500/20 text-green-400',
  false_alarm: 'bg-slate-500/20 text-slate-400',
};

export default function IncidentCard({ incident, onClick, compact = false }) {
  const cfg = TYPE_CONFIG[incident.type] || TYPE_CONFIG.unknown;
  const Icon = cfg.icon;
  const isCritical = incident.severity === 'critical';
  const isActive = !['resolved', 'false_alarm'].includes(incident.status);

  return (
    <motion.div
      whileHover={{ scale: 1.01, y: -1 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onClick?.(incident)}
      className={`card cursor-pointer border transition-all duration-200 ${cfg.border} ${isCritical && isActive ? 'neon-border-red emergency-pulse' : 'hover:border-white/10'}`}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-10 h-10 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center flex-shrink-0`}>
          <Icon size={18} className={cfg.color} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-500">{incident.incidentId}</span>
                {isCritical && isActive && (
                  <span className="flex items-center gap-1 text-xs text-red-400 font-semibold animate-pulse">
                    <AlertTriangle size={10} /> CRITICAL
                  </span>
                )}
              </div>
              <h3 className="text-sm font-semibold text-white mt-0.5 leading-tight">{incident.title}</h3>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${STATUS_BADGES[incident.status] || 'bg-slate-500/20 text-slate-400'}`}>
              {incident.status?.replace('_', ' ')}
            </span>
          </div>

          {!compact && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{incident.description}</p>
          )}

          <div className="flex items-center gap-4 mt-2 flex-wrap">
            <div className="flex items-center gap-1">
              <span className={`badge-${incident.severity}`}>
                {incident.severity}
              </span>
            </div>
            {incident.location?.floor != null && (
              <span className="text-xs text-slate-500">Floor {incident.location.floor}</span>
            )}
            {incident.location?.zone && (
              <span className="text-xs text-slate-500">· {incident.location.zone}</span>
            )}
            {incident.affectedPeople > 0 && (
              <span className="text-xs text-slate-500">· {incident.affectedPeople} affected</span>
            )}
            <div className="flex items-center gap-1 ml-auto text-xs text-slate-600">
              <Clock size={10} />
              <span>{formatDistanceToNow(new Date(incident.createdAt), { addSuffix: true })}</span>
            </div>
          </div>

          {/* AI confidence bar */}
          {incident.aiVerification?.confidence && (
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-600">AI Confidence</span>
                <span className="text-xs font-semibold text-blue-400">{incident.aiVerification.confidence}%</span>
              </div>
              <div className="h-1 bg-crisis-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${incident.aiVerification.confidence}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className={`h-full rounded-full ${incident.aiVerification.confidence >= 80 ? 'bg-red-500' : incident.aiVerification.confidence >= 60 ? 'bg-amber-500' : 'bg-blue-500'}`}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
