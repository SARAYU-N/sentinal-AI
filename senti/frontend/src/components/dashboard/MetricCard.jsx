import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function MetricCard({ title, value, unit, icon: Icon, color = 'blue', trend, trendLabel, pulse, subtitle }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const target = typeof value === 'number' ? value : parseInt(value) || 0;
    const duration = 800;
    const steps = 40;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) { setDisplayed(target); clearInterval(timer); }
      else setDisplayed(Math.round(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  const colors = {
    red: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: 'text-red-400' },
    blue: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: 'text-blue-400' },
    green: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: 'text-green-400' },
    amber: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: 'text-amber-400' },
    purple: { text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', icon: 'text-purple-400' },
  };
  const c = colors[color] || colors.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`metric-card border ${c.border} ${pulse ? 'emergency-pulse' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <div className="flex items-end gap-2 mt-2">
            <motion.span
              key={value}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`text-3xl font-bold ${c.text} tabular-nums`}
            >
              {typeof value === 'number' ? displayed : value}
            </motion.span>
            {unit && <span className="text-sm text-slate-500 mb-1">{unit}</span>}
          </div>
          {subtitle && <p className="text-xs text-slate-600 mt-1">{subtitle}</p>}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend >= 0 ? 'text-red-400' : 'text-green-400'}`}>
              {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span>{Math.abs(trend)}% {trendLabel || ''}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center`}>
            <Icon size={20} className={c.icon} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
