export const MOCK_VENUE = {
  _id: 'demo-venue',
  name: 'Grand Horizon Hotel & Convention Center',
  type: 'hotel',
  address: '1200 Harbor Boulevard, San Francisco, CA',
  location: { lat: 37.7749, lng: -122.4194 },
  floors: 24,
  capacity: 2400,
  currentOccupancy: 1847,
  zones: [
    { name: 'Lobby', floor: 1, capacity: 300 },
    { name: 'Grand Ballroom', floor: 2, capacity: 800 },
    { name: 'Restaurant', floor: 3, capacity: 200 },
    { name: 'Pool & Spa', floor: 4, capacity: 150 },
    { name: 'Parking B1', floor: -1, capacity: 500 },
  ],
  nearbyServices: {
    fireStation: { name: 'SFFD Station 1', distance: 1.2, phone: '911' },
    policeStation: { name: 'SFPD Central', distance: 0.8, phone: '911' },
    hospital: { name: 'SF General Hospital', distance: 2.1, phone: '+1-555-0911' },
  },
};

export const MOCK_INCIDENTS = [
  {
    _id: 'inc-001',
    incidentId: 'INC-DEMO0001',
    type: 'fire',
    severity: 'critical',
    status: 'responding',
    title: 'Kitchen Fire — Restaurant Level 3',
    description: 'Smoke detector triggered in restaurant kitchen. Multiple guests reported smoke smell. AI confidence: 94%',
    location: { floor: 3, zone: 'Restaurant Kitchen', roomNumber: 'K-301', lat: 37.7748, lng: -122.4193 },
    affectedPeople: 87,
    aiVerification: { confidence: 94, reasoning: 'Smoke sensor critical + panic button + keyword match confirms fire emergency' },
    sources: [{ type: 'sensor' }, { type: 'panic_button' }, { type: 'sms' }],
    timeline: [
      { event: 'Smoke sensor exceeded critical threshold (85 AQI)', timestamp: new Date(Date.now() - 12 * 60000), actorName: 'CrisisGrid AI' },
      { event: 'Guest panic button triggered — Room 312', timestamp: new Date(Date.now() - 10 * 60000), actorName: 'John Guest' },
      { event: 'AI verification: 94% confidence FIRE', timestamp: new Date(Date.now() - 9 * 60000), actorName: 'CrisisGrid AI' },
      { event: 'Fire Department dispatched — ETA 4 min', timestamp: new Date(Date.now() - 8 * 60000), actorName: 'CrisisGrid AI' },
      { event: 'All guests floors 3-5 notified for evacuation', timestamp: new Date(Date.now() - 7 * 60000), actorName: 'System' },
      { event: 'Unit Alpha on scene — assessing situation', timestamp: new Date(Date.now() - 3 * 60000), actorName: 'Unit Alpha' },
    ],
    createdAt: new Date(Date.now() - 12 * 60000),
    venueId: { name: 'Grand Horizon Hotel', address: '1200 Harbor Blvd, SF' },
  },
  {
    _id: 'inc-002',
    incidentId: 'INC-DEMO0002',
    type: 'medical',
    severity: 'high',
    status: 'dispatched',
    title: 'Medical Emergency — Room 1507',
    description: 'Guest reported unresponsive person. Possible cardiac event. Ambulance dispatched.',
    location: { floor: 15, zone: 'Guest Rooms', roomNumber: '1507', lat: 37.7749, lng: -122.4194 },
    affectedPeople: 2,
    aiVerification: { confidence: 88, reasoning: 'Panic button + medical keywords confirm emergency' },
    sources: [{ type: 'panic_button' }],
    timeline: [
      { event: 'Panic button triggered — Room 1507', timestamp: new Date(Date.now() - 5 * 60000), actorName: 'Guest' },
      { event: 'Ambulance dispatched — ETA 6 min', timestamp: new Date(Date.now() - 4 * 60000), actorName: 'CrisisGrid AI' },
    ],
    createdAt: new Date(Date.now() - 5 * 60000),
    venueId: { name: 'Grand Horizon Hotel', address: '1200 Harbor Blvd, SF' },
  },
  {
    _id: 'inc-003',
    incidentId: 'INC-DEMO0003',
    type: 'stampede',
    severity: 'high',
    status: 'confirmed',
    title: 'Crowd Surge — Grand Ballroom',
    description: 'CCTV detected unusual crowd movement. Density at 96% capacity.',
    location: { floor: 2, zone: 'Grand Ballroom', lat: 37.7749, lng: -122.4192 },
    affectedPeople: 720,
    aiVerification: { confidence: 78, reasoning: 'CCTV crowd anomaly + density sensor warning' },
    sources: [{ type: 'cctv' }, { type: 'sensor' }],
    timeline: [
      { event: 'CCTV anomaly: crowd rush pattern detected', timestamp: new Date(Date.now() - 2 * 60000), actorName: 'CrisisGrid AI' },
      { event: 'Security team alerted — crowd management activated', timestamp: new Date(Date.now() - 90000), actorName: 'CrisisGrid AI' },
    ],
    createdAt: new Date(Date.now() - 2 * 60000),
    venueId: { name: 'Grand Horizon Hotel', address: '1200 Harbor Blvd, SF' },
  },
  {
    _id: 'inc-004',
    incidentId: 'INC-DEMO0004',
    type: 'security_threat',
    severity: 'medium',
    status: 'resolved',
    title: 'Suspicious Package — Lobby',
    description: 'Unattended bag at reception. Bomb squad cleared — personal belongings.',
    location: { floor: 1, zone: 'Main Lobby', lat: 37.7750, lng: -122.4194 },
    affectedPeople: 15,
    aiVerification: { confidence: 55, reasoning: 'Staff report of unattended item in public area' },
    sources: [{ type: 'staff_trigger' }],
    timeline: [],
    createdAt: new Date(Date.now() - 45 * 60000),
    resolvedAt: new Date(Date.now() - 20 * 60000),
    venueId: { name: 'Grand Horizon Hotel', address: '1200 Harbor Blvd, SF' },
  },
];

export const MOCK_SENSORS = [
  { _id: 's1', sensorId: 'SMK-F3-Z1', type: 'smoke', status: 'critical', currentValue: 85, unit: 'AQI', threshold: { warning: 40, critical: 70 }, location: { floor: 3, zone: 'Restaurant Kitchen' } },
  { _id: 's2', sensorId: 'HT-F3-Z1', type: 'heat', status: 'warning', currentValue: 78, unit: '°C', threshold: { warning: 60, critical: 80 }, location: { floor: 3, zone: 'Kitchen' } },
  { _id: 's3', sensorId: 'GS-F1-Z2', type: 'gas', status: 'normal', currentValue: 12, unit: 'ppm', threshold: { warning: 30, critical: 60 }, location: { floor: 1, zone: 'Lobby Utility' } },
  { _id: 's4', sensorId: 'MT-F2-Z1', type: 'motion', status: 'warning', currentValue: 340, unit: 'count', threshold: { warning: 200, critical: 400 }, location: { floor: 2, zone: 'Grand Ballroom' } },
  { _id: 's5', sensorId: 'FLD-BM-Z1', type: 'flood', status: 'normal', currentValue: 5, unit: 'cm', threshold: { warning: 20, critical: 50 }, location: { floor: -1, zone: 'Parking B1' } },
  { _id: 's6', sensorId: 'CD-F2-Z1', type: 'crowd_density', status: 'warning', currentValue: 720, unit: 'people', threshold: { warning: 600, critical: 750 }, location: { floor: 2, zone: 'Grand Ballroom' } },
];

export const MOCK_RESPONDERS = [
  { _id: 'r1', name: 'Unit Alpha — Fire', type: 'fire_fighter', status: 'on_scene', unit: 'SFFD Alpha', eta: 0, currentLocation: { lat: 37.7748, lng: -122.4193 } },
  { _id: 'r2', name: 'Officer Rivera', type: 'police', status: 'responding', unit: 'SFPD Central', eta: 3, currentLocation: { lat: 37.7760, lng: -122.4160 } },
  { _id: 'r3', name: 'Paramedic Unit 7', type: 'paramedic', status: 'responding', unit: 'SFFD EMS', eta: 6, currentLocation: { lat: 37.7770, lng: -122.4180 } },
  { _id: 'r4', name: 'Security Team Bravo', type: 'security', status: 'available', unit: 'Hotel Security', eta: 0 },
  { _id: 'r5', name: 'Evacuation Lead Chen', type: 'evacuation_officer', status: 'on_scene', unit: 'Emergency Response', eta: 0 },
];

export const MOCK_ALERTS = [
  { _id: 'a1', type: 'emergency', title: '🔥 FIRE EMERGENCY', message: 'Fire at Floor 3 Restaurant Kitchen. Evacuate via emergency exits. Do NOT use elevators.', isActive: true, createdAt: new Date(Date.now() - 9 * 60000) },
  { _id: 'a2', type: 'warning', title: '🚑 MEDICAL EMERGENCY', message: 'Medical emergency on Floor 15. Keep corridors clear for medical personnel.', isActive: true, createdAt: new Date(Date.now() - 4 * 60000) },
  { _id: 'a3', type: 'warning', title: '⚠️ CROWD ALERT', message: 'Grand Ballroom at capacity. Additional guests directed to overflow areas.', isActive: true, createdAt: new Date(Date.now() - 2 * 60000) },
];

export const MOCK_MESSAGES = [
  { _id: 'm1', senderName: 'CrisisGrid AI', senderRole: 'system', content: 'FIRE CONFIRMED at Floor 3. Evacuating floors 3-7. All units respond.', type: 'system', createdAt: new Date(Date.now() - 9 * 60000) },
  { _id: 'm2', senderName: 'Sarah Chen', senderRole: 'staff', content: 'Floors 3 and 4 being evacuated. Using stairwells B and C.', type: 'text', createdAt: new Date(Date.now() - 7 * 60000) },
  { _id: 'm3', senderName: 'Unit Alpha', senderRole: 'responder', content: 'On scene. Fire contained to kitchen. Suppression in progress.', type: 'text', createdAt: new Date(Date.now() - 3 * 60000) },
  { _id: 'm4', senderName: 'John Guest', senderRole: 'guest', content: 'HELP! I can see smoke in the hallway on floor 3! Room 312', type: 'sos', createdAt: new Date(Date.now() - 10 * 60000) },
  { _id: 'm5', senderName: 'Alex Morgan', senderRole: 'admin', content: 'All guests on floors 3-7 have been notified. 87 evacuating via exit A and B.', type: 'text', createdAt: new Date(Date.now() - 6 * 60000) },
];

export const MOCK_ANALYTICS = {
  summary: { total: 47, active: 3, resolved: 38, falseAlarms: 6 },
  bySeverity: { critical: 8, high: 15, medium: 18, low: 6 },
  byType: { fire: 12, medical: 18, violence: 5, flood: 3, gas_leak: 2, stampede: 4, security_threat: 3 },
  avgResolutionMinutes: 23,
  trends: [
    { _id: '2026-04-22', count: 3, critical: 1 },
    { _id: '2026-04-23', count: 5, critical: 2 },
    { _id: '2026-04-24', count: 2, critical: 0 },
    { _id: '2026-04-25', count: 7, critical: 3 },
    { _id: '2026-04-26', count: 4, critical: 1 },
    { _id: '2026-04-27', count: 6, critical: 2 },
    { _id: '2026-04-28', count: 3, critical: 1 },
  ],
};
