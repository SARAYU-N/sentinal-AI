import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Heart, Shield, Users, Wind, Droplets, MapPin, Navigation2, ZoomIn, ZoomOut, Layers } from 'lucide-react';

const TYPE_CONFIG = {
  fire: { icon: Flame, color: '#ff2d55', label: 'Fire' },
  medical: { icon: Heart, color: '#00c48c', label: 'Medical' },
  violence: { icon: Shield, color: '#ff9f0a', label: 'Violence' },
  stampede: { icon: Users, color: '#ff2d55', label: 'Stampede' },
  gas_leak: { icon: Wind, color: '#ffd60a', label: 'Gas Leak' },
  flood: { icon: Droplets, color: '#5ac8fa', label: 'Flood' },
  security_threat: { icon: Shield, color: '#ff9f0a', label: 'Security' },
};

// Map of venue zones (relative positions for display)
const VENUE_ZONES = [
  { id: 'lobby', name: 'Lobby', x: 50, y: 75, width: 30, height: 15, floor: 1 },
  { id: 'ballroom', name: 'Grand Ballroom', x: 20, y: 50, width: 35, height: 20, floor: 2 },
  { id: 'restaurant', name: 'Restaurant', x: 60, y: 45, width: 25, height: 18, floor: 3 },
  { id: 'pool', name: 'Pool & Spa', x: 65, y: 65, width: 20, height: 15, floor: 4 },
  { id: 'parking', name: 'Parking B1', x: 30, y: 85, width: 40, height: 12, floor: -1 },
];

// Normalize lat/lng to SVG coordinates (relative to venue center)
const toMapCoords = (lat, lng, centerLat = 37.7749, centerLng = -122.4194) => {
  const scale = 5000;
  const x = 50 + (lng - centerLng) * scale;
  const y = 50 - (lat - centerLat) * scale;
  return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
};

export default function IncidentMap({ incidents = [], responders = [], className = '' }) {
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [showHeatmap, setShowHeatmap] = useState(false);

  return (
    <div className={`relative bg-crisis-800 rounded-2xl overflow-hidden border border-white/5 ${className}`}>
      {/* Map Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
        <button onClick={() => setZoom(z => Math.min(z + 0.2, 2))} className="w-8 h-8 glass border border-white/10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-colors">
          <ZoomIn size={14} />
        </button>
        <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.6))} className="w-8 h-8 glass border border-white/10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-colors">
          <ZoomOut size={14} />
        </button>
        <button onClick={() => setShowHeatmap(!showHeatmap)} className={`w-8 h-8 glass border rounded-lg flex items-center justify-center transition-colors ${showHeatmap ? 'border-blue-500/40 text-blue-400' : 'border-white/10 text-slate-400 hover:text-white'}`}>
          <Layers size={14} />
        </button>
      </div>

      {/* Map Legend */}
      <div className="absolute top-3 left-3 z-20 glass rounded-xl border border-white/8 p-2 space-y-1">
        <div className="text-xs font-semibold text-slate-500 mb-1.5">LEGEND</div>
        {Object.entries(TYPE_CONFIG).slice(0, 4).map(([type, cfg]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cfg.color }} />
            <span className="text-xs text-slate-400">{cfg.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <Navigation2 size={10} className="text-blue-400" />
          <span className="text-xs text-slate-400">Responder</span>
        </div>
      </div>

      {/* SVG Map */}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        style={{ transform: `scale(${zoom})`, transition: 'transform 0.3s ease' }}
      >
        {/* Background grid */}
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(0,122,255,0.06)" strokeWidth="0.3" />
          </pattern>
          {showHeatmap && incidents.filter(i => !['resolved', 'false_alarm'].includes(i.status)).map((inc, idx) => {
            const pos = inc.location?.lat ? toMapCoords(inc.location.lat, inc.location.lng) : { x: 50, y: 50 };
            return (
              <radialGradient key={idx} id={`heat-${idx}`} cx={`${pos.x}%`} cy={`${pos.y}%`} r="20%">
                <stop offset="0%" stopColor={inc.severity === 'critical' ? '#ff2d55' : '#ff9f0a'} stopOpacity="0.3" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </radialGradient>
            );
          })}
        </defs>

        <rect width="100" height="100" fill="url(#grid)" />

        {/* Venue outline */}
        <rect x="15" y="20" width="70" height="70" rx="2" fill="rgba(13,21,37,0.9)" stroke="rgba(0,122,255,0.15)" strokeWidth="0.5" />

        {/* Zone overlays */}
        {VENUE_ZONES.map(zone => (
          <g key={zone.id}>
            <rect
              x={zone.x} y={zone.y}
              width={zone.width} height={zone.height}
              rx="1"
              fill="rgba(30,49,84,0.4)"
              stroke="rgba(0,122,255,0.12)"
              strokeWidth="0.3"
            />
            <text x={zone.x + zone.width / 2} y={zone.y + zone.height / 2 + 1.5} textAnchor="middle" fontSize="2" fill="rgba(148,163,184,0.5)">
              {zone.name}
            </text>
          </g>
        ))}

        {/* Heatmap blobs */}
        {showHeatmap && incidents.filter(i => !['resolved', 'false_alarm'].includes(i.status)).map((inc, idx) => {
          const pos = inc.location?.lat ? toMapCoords(inc.location.lat, inc.location.lng) : { x: 55, y: 45 };
          return <circle key={`heat-${idx}`} cx={pos.x} cy={pos.y} r="12" fill={`url(#heat-${idx})`} />;
        })}

        {/* Venue label */}
        <text x="50" y="18" textAnchor="middle" fontSize="2.5" fill="rgba(0,122,255,0.6)" fontWeight="bold">
          Grand Horizon Hotel & Convention Center
        </text>
        <text x="50" y="21" textAnchor="middle" fontSize="1.8" fill="rgba(100,116,139,0.5)">
          1200 Harbor Blvd, San Francisco
        </text>

        {/* Responder markers */}
        {responders.map((r, idx) => {
          const pos = r.currentLocation?.lat ? toMapCoords(r.currentLocation.lat, r.currentLocation.lng) : { x: 50 + idx * 3, y: 55 };
          return (
            <g key={r._id || idx}>
              <circle cx={pos.x} cy={pos.y} r="2" fill="rgba(0,122,255,0.2)" className="animate-ping" />
              <circle cx={pos.x} cy={pos.y} r="1.5" fill="#007aff" />
              <polygon points={`${pos.x},${pos.y - 2.5} ${pos.x - 1.2},${pos.y - 4.5} ${pos.x + 1.2},${pos.y - 4.5}`} fill="#007aff" />
            </g>
          );
        })}

        {/* Incident markers */}
        {incidents.map((inc, idx) => {
          const cfg = TYPE_CONFIG[inc.type] || { color: '#ff9f0a' };
          const pos = inc.location?.lat ? toMapCoords(inc.location.lat, inc.location.lng) : { x: 45 + idx * 5, y: 50 };
          const isActive = !['resolved', 'false_alarm'].includes(inc.status);

          return (
            <g key={inc._id || idx} style={{ cursor: 'pointer' }} onClick={() => setSelectedIncident(inc)}>
              {isActive && (
                <circle cx={pos.x} cy={pos.y} r="4" fill={cfg.color} opacity="0.2" className="animate-ping" />
              )}
              <circle cx={pos.x} cy={pos.y} r="3" fill={cfg.color} opacity={isActive ? 1 : 0.4} />
              <text x={pos.x} y={pos.y + 0.8} textAnchor="middle" fontSize="2.5" fill="white">
                {inc.type === 'fire' ? '🔥' : inc.type === 'medical' ? '+' : inc.type === 'violence' ? '!' : '⚠'}
              </text>
              <text x={pos.x} y={pos.y + 6} textAnchor="middle" fontSize="1.8" fill={cfg.color} fontWeight="bold">
                {inc.severity?.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Selected incident tooltip */}
      <AnimatePresence>
        {selectedIncident && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-4 left-4 right-4 glass rounded-xl border border-white/10 p-3 z-30"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className={`badge-${selectedIncident.severity} inline-flex mb-1`}>{selectedIncident.severity}</div>
                <h4 className="text-sm font-semibold text-white">{selectedIncident.title}</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Floor {selectedIncident.location?.floor} · {selectedIncident.location?.zone}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{selectedIncident.affectedPeople} people affected</p>
              </div>
              <button onClick={() => setSelectedIncident(null)} className="text-slate-600 hover:text-white text-lg leading-none">×</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
