require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Venue = require('../models/Venue');
const Incident = require('../models/Incident');
const Responder = require('../models/Responder');
const SensorData = require('../models/SensorData');
const Alert = require('../models/Alert');
const Message = require('../models/Message');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crisisgrid';

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}), Venue.deleteMany({}), Incident.deleteMany({}),
    Responder.deleteMany({}), SensorData.deleteMany({}), Alert.deleteMany({}), Message.deleteMany({}),
  ]);
  console.log('🧹 Cleared existing data');

  // Create Users
  const users = await User.insertMany([
    { name: 'Alex Morgan', email: 'admin@crisisgrid.demo', password: await bcrypt.hash('demo123456', 12), role: 'admin', phone: '+1-555-0101' },
    { name: 'Sarah Chen', email: 'staff@crisisgrid.demo', password: await bcrypt.hash('demo123456', 12), role: 'staff', phone: '+1-555-0102' },
    { name: 'John Guest', email: 'guest@crisisgrid.demo', password: await bcrypt.hash('demo123456', 12), role: 'guest', phone: '+1-555-0103' },
    { name: 'Mike Torres', email: 'responder@crisisgrid.demo', password: await bcrypt.hash('demo123456', 12), role: 'responder', phone: '+1-555-0104' },
    { name: 'Lisa Park', email: 'security@crisisgrid.demo', password: await bcrypt.hash('demo123456', 12), role: 'security', phone: '+1-555-0105' },
  ]);
  console.log(`✅ Created ${users.length} users`);

  // Create Venue
  const venue = await Venue.create({
    name: 'Grand Horizon Hotel & Convention Center',
    type: 'hotel',
    address: '1200 Harbor Boulevard',
    city: 'San Francisco',
    country: 'USA',
    location: { lat: 37.7749, lng: -122.4194 },
    floors: 24,
    capacity: 2400,
    currentOccupancy: 1847,
    adminId: users[0]._id,
    zones: [
      { name: 'Lobby', floor: 1, capacity: 300, type: 'public' },
      { name: 'Grand Ballroom', floor: 2, capacity: 800, type: 'event' },
      { name: 'Restaurant', floor: 3, capacity: 200, type: 'dining' },
      { name: 'Pool & Spa', floor: 4, capacity: 150, type: 'leisure' },
      { name: 'Business Center', floor: 5, capacity: 100, type: 'office' },
      { name: 'Parking B1', floor: -1, capacity: 500, type: 'parking' },
    ],
    emergencyContacts: [
      { name: 'Emergency Director', role: 'Admin', phone: '+1-555-0200', email: 'emergency@grandhotel.com' },
      { name: 'Security Chief', role: 'Security', phone: '+1-555-0201', email: 'security@grandhotel.com' },
    ],
    nearbyServices: {
      fireStation: { name: 'SFFD Station 1', distance: 1.2, phone: '911', lat: 37.7780, lng: -122.4100 },
      policeStation: { name: 'SFPD Central Station', distance: 0.8, phone: '911', lat: 37.7790, lng: -122.4150 },
      hospital: { name: 'SF General Hospital', distance: 2.1, phone: '+1-555-0911', lat: 37.7550, lng: -122.4050 },
    },
    evacuationRoutes: [
      { name: 'Primary Exit A', description: 'Main lobby → Harbor Blvd exit', floor: 1, exits: ['Main Entrance', 'Side Exit A'] },
      { name: 'Emergency Stairwell B', description: 'All floors via east stairwell', floor: 0, exits: ['East Emergency Door'] },
      { name: 'Roof Access', description: 'Top floor emergency access for helicopter', floor: 24, exits: ['Helipad'] },
    ],
  });
  console.log(`✅ Created venue: ${venue.name}`);

  // Update user venueIds
  await User.updateMany({}, { venueId: venue._id });

  // Create Responders
  const responders = await Responder.insertMany([
    { name: 'Unit Alpha — Fire', type: 'fire_fighter', unit: 'SFFD Alpha', badgeNumber: 'FF-001', phone: '+1-555-1001', status: 'available', currentLocation: { lat: 37.7780, lng: -122.4100 }, venueId: venue._id, isOnDuty: true },
    { name: 'Officer Rivera', type: 'police', unit: 'SFPD Central', badgeNumber: 'PD-042', phone: '+1-555-1002', status: 'available', currentLocation: { lat: 37.7790, lng: -122.4150 }, venueId: venue._id, isOnDuty: true },
    { name: 'Paramedic Unit 7', type: 'paramedic', unit: 'SFFD EMS', badgeNumber: 'PM-007', phone: '+1-555-1003', status: 'available', currentLocation: { lat: 37.7760, lng: -122.4180 }, venueId: venue._id, isOnDuty: true },
    { name: 'Security Team Bravo', type: 'security', unit: 'Hotel Security', badgeNumber: 'SEC-B', phone: '+1-555-1004', status: 'available', currentLocation: { lat: 37.7749, lng: -122.4194 }, venueId: venue._id, isOnDuty: true },
    { name: 'Evacuation Lead — Chen', type: 'evacuation_officer', unit: 'Emergency Response', badgeNumber: 'EV-003', phone: '+1-555-1005', status: 'available', currentLocation: { lat: 37.7745, lng: -122.4200 }, venueId: venue._id, isOnDuty: true },
    { name: 'First Aid — Torres', type: 'first_aid', unit: 'Hotel Medical', badgeNumber: 'FA-002', phone: '+1-555-1006', status: 'responding', currentLocation: { lat: 37.7750, lng: -122.4195 }, venueId: venue._id, isOnDuty: true },
  ]);
  console.log(`✅ Created ${responders.length} responders`);

  // Create Sensors
  const sensors = await SensorData.insertMany([
    { sensorId: 'SMK-F3-Z1', venueId: venue._id, type: 'smoke', location: { floor: 3, zone: 'Restaurant Kitchen', lat: 37.7749, lng: -122.4194, description: 'Kitchen extraction area' }, currentValue: 85, unit: 'AQI', threshold: { warning: 40, critical: 70 }, status: 'critical' },
    { sensorId: 'HT-F3-Z1', venueId: venue._id, type: 'heat', location: { floor: 3, zone: 'Restaurant Kitchen', lat: 37.7748, lng: -122.4193 }, currentValue: 78, unit: '°C', threshold: { warning: 60, critical: 80 }, status: 'warning' },
    { sensorId: 'GS-F1-Z2', venueId: venue._id, type: 'gas', location: { floor: 1, zone: 'Lobby Utility Room', lat: 37.7750, lng: -122.4196 }, currentValue: 12, unit: 'ppm', threshold: { warning: 30, critical: 60 }, status: 'normal' },
    { sensorId: 'MT-F2-Z1', venueId: venue._id, type: 'motion', location: { floor: 2, zone: 'Grand Ballroom', lat: 37.7749, lng: -122.4192 }, currentValue: 340, unit: 'count', threshold: { warning: 200, critical: 400 }, status: 'warning' },
    { sensorId: 'FLD-BM-Z1', venueId: venue._id, type: 'flood', location: { floor: -1, zone: 'Parking B1', lat: 37.7748, lng: -122.4195 }, currentValue: 5, unit: 'cm', threshold: { warning: 20, critical: 50 }, status: 'normal' },
    { sensorId: 'CD-F2-Z1', venueId: venue._id, type: 'crowd_density', location: { floor: 2, zone: 'Grand Ballroom', lat: 37.7749, lng: -122.4192 }, currentValue: 720, unit: 'people', threshold: { warning: 600, critical: 750 }, status: 'warning' },
  ]);
  console.log(`✅ Created ${sensors.length} sensors`);

  // Create Incidents
  const incidents = await Incident.insertMany([
    {
      incidentId: 'INC-DEMO0001',
      venueId: venue._id,
      type: 'fire',
      severity: 'critical',
      status: 'responding',
      title: 'Kitchen Fire — Restaurant Level 3',
      description: 'Smoke detector triggered in restaurant kitchen. Multiple guests reported smoke smell.',
      location: { lat: 37.7748, lng: -122.4193, floor: 3, zone: 'Restaurant Kitchen', roomNumber: 'K-301' },
      sources: [
        { type: 'sensor', confidence: 85, data: { sensorId: 'SMK-F3-Z1', value: 85 }, timestamp: new Date(Date.now() - 12 * 60000) },
        { type: 'panic_button', confidence: 70, data: { userId: users[2]._id }, timestamp: new Date(Date.now() - 10 * 60000) },
        { type: 'sms', confidence: 60, data: { message: 'I can smell smoke from the restaurant!' }, timestamp: new Date(Date.now() - 8 * 60000) },
      ],
      aiVerification: { confidence: 94, reasoning: 'Smoke sensor critical + panic button + keyword match confirms fire emergency', verifiedAt: new Date(Date.now() - 9 * 60000), sources: ['Sensor corroboration', 'Multiple human reports'] },
      affectedPeople: 87,
      reportedBy: users[2]._id,
      timeline: [
        { event: 'Smoke sensor SMK-F3-Z1 exceeded critical threshold (85 AQI)', timestamp: new Date(Date.now() - 12 * 60000), actorName: 'CrisisGrid AI' },
        { event: 'Guest panic button triggered — Room 312', timestamp: new Date(Date.now() - 10 * 60000), actorName: 'John Guest' },
        { event: 'AI verification completed: 94% confidence FIRE', timestamp: new Date(Date.now() - 9 * 60000), actorName: 'CrisisGrid AI' },
        { event: 'Fire Department dispatched — ETA 4 minutes', timestamp: new Date(Date.now() - 8 * 60000), actorName: 'CrisisGrid AI' },
        { event: 'All guests on floors 3-5 notified for evacuation', timestamp: new Date(Date.now() - 7 * 60000), actorName: 'System' },
        { event: 'Unit Alpha on scene — assessing situation', timestamp: new Date(Date.now() - 3 * 60000), actorName: 'Unit Alpha' },
      ],
    },
    {
      incidentId: 'INC-DEMO0002',
      venueId: venue._id,
      type: 'medical',
      severity: 'high',
      status: 'dispatched',
      title: 'Medical Emergency — Room 1507',
      description: 'Guest reported unresponsive person in room 1507. Possible cardiac event.',
      location: { lat: 37.7749, lng: -122.4194, floor: 15, zone: 'Guest Rooms', roomNumber: '1507' },
      sources: [{ type: 'panic_button', confidence: 90, data: { roomNumber: '1507' }, timestamp: new Date(Date.now() - 5 * 60000) }],
      aiVerification: { confidence: 88, reasoning: 'Panic button from guest room with medical keywords', verifiedAt: new Date(Date.now() - 4 * 60000) },
      affectedPeople: 2,
      reportedBy: users[2]._id,
      timeline: [
        { event: 'Panic button triggered — Room 1507', timestamp: new Date(Date.now() - 5 * 60000), actorName: 'Guest' },
        { event: 'Ambulance dispatched — ETA 6 minutes', timestamp: new Date(Date.now() - 4 * 60000), actorName: 'CrisisGrid AI' },
        { event: 'Hotel first aid team en route to Room 1507', timestamp: new Date(Date.now() - 3 * 60000), actorName: 'Sarah Chen' },
      ],
    },
    {
      incidentId: 'INC-DEMO0003',
      venueId: venue._id,
      type: 'stampede',
      severity: 'high',
      status: 'confirmed',
      title: 'Crowd Surge — Grand Ballroom',
      description: 'CCTV detected unusual crowd movement in ballroom. Crowd density approaching critical levels.',
      location: { lat: 37.7749, lng: -122.4192, floor: 2, zone: 'Grand Ballroom' },
      sources: [
        { type: 'cctv', confidence: 75, data: { cameraId: 'CAM-F2-01', anomaly: 'crowd_rush' }, timestamp: new Date(Date.now() - 2 * 60000) },
        { type: 'sensor', confidence: 80, data: { sensorId: 'CD-F2-Z1', value: 720 }, timestamp: new Date(Date.now() - 2 * 60000) },
      ],
      aiVerification: { confidence: 78, reasoning: 'CCTV crowd anomaly + density sensor warning = stampede risk', verifiedAt: new Date(Date.now() - 90000) },
      affectedPeople: 720,
      reportedBy: users[1]._id,
      timeline: [
        { event: 'CCTV anomaly detected: crowd rush pattern in Ballroom', timestamp: new Date(Date.now() - 2 * 60000), actorName: 'CrisisGrid AI' },
        { event: 'Crowd density sensor: 720/750 capacity', timestamp: new Date(Date.now() - 2 * 60000), actorName: 'System' },
        { event: 'Security team alerted — crowd management protocol activated', timestamp: new Date(Date.now() - 90000), actorName: 'CrisisGrid AI' },
      ],
    },
    {
      incidentId: 'INC-DEMO0004',
      venueId: venue._id,
      type: 'security_threat',
      severity: 'medium',
      status: 'resolved',
      title: 'Suspicious Package — Lobby',
      description: 'Unattended bag reported near reception. Bomb squad called as precaution. Item was personal belongings.',
      location: { lat: 37.7750, lng: -122.4194, floor: 1, zone: 'Main Lobby' },
      sources: [{ type: 'staff_trigger', confidence: 65, data: { staffId: users[1]._id }, timestamp: new Date(Date.now() - 45 * 60000) }],
      aiVerification: { confidence: 55, reasoning: 'Staff report of unattended item in public area', verifiedAt: new Date(Date.now() - 44 * 60000) },
      affectedPeople: 15,
      reportedBy: users[1]._id,
      status: 'resolved',
      resolvedAt: new Date(Date.now() - 20 * 60000),
      resolutionNotes: 'Item identified as personal belongings of hotel guest. False alarm confirmed.',
      timeline: [
        { event: 'Staff reported suspicious unattended bag', timestamp: new Date(Date.now() - 45 * 60000), actorName: 'Sarah Chen' },
        { event: 'Police notified — silent alert sent', timestamp: new Date(Date.now() - 43 * 60000), actorName: 'CrisisGrid AI' },
        { event: 'Bomb squad cleared the item — false alarm', timestamp: new Date(Date.now() - 20 * 60000), actorName: 'Officer Rivera' },
        { event: 'Incident resolved — all clear issued', timestamp: new Date(Date.now() - 18 * 60000), actorName: 'Alex Morgan' },
      ],
    },
  ]);
  console.log(`✅ Created ${incidents.length} incidents`);

  // Create Alerts
  await Alert.insertMany([
    {
      incidentId: incidents[0]._id,
      venueId: venue._id,
      type: 'emergency',
      title: '🔥 FIRE EMERGENCY',
      message: 'Fire detected at Grand Horizon Hotel, Restaurant Kitchen, Floor 3. Evacuate immediately via emergency exits. Do NOT use elevators.',
      targetAudience: 'all',
      priority: 10,
      isActive: true,
    },
    {
      incidentId: incidents[1]._id,
      venueId: venue._id,
      type: 'warning',
      title: '🚑 MEDICAL EMERGENCY',
      message: 'Medical emergency on Floor 15. Medical team has been alerted. Please keep corridors clear.',
      targetAudience: 'staff',
      priority: 8,
      isActive: true,
    },
    {
      incidentId: incidents[2]._id,
      venueId: venue._id,
      type: 'warning',
      title: '⚠️ CROWD ALERT',
      message: 'Grand Ballroom is at capacity. Additional guests are being directed to overflow areas.',
      targetAudience: 'guests',
      priority: 6,
      isActive: true,
    },
  ]);

  // Create messages
  await Message.insertMany([
    { incidentId: incidents[0]._id, venueId: venue._id, senderId: users[0]._id, senderName: 'Alex Morgan', senderRole: 'admin', type: 'system', content: 'FIRE CONFIRMED at Floor 3. Evacuating floors 3-7. All units respond.', channel: 'command', isEmergency: true },
    { incidentId: incidents[0]._id, venueId: venue._id, senderId: users[1]._id, senderName: 'Sarah Chen', senderRole: 'staff', content: 'Floors 3 and 4 being evacuated now. Using stairwells B and C.', channel: 'command' },
    { incidentId: incidents[0]._id, venueId: venue._id, senderId: users[3]._id, senderName: 'Mike Torres', senderRole: 'responder', content: 'Unit Alpha on scene. Fire contained to kitchen area. Suppression in progress.', channel: 'responder' },
    { incidentId: incidents[0]._id, venueId: venue._id, senderId: users[2]._id, senderName: 'John Guest', senderRole: 'guest', type: 'sos', content: 'HELP! I can see smoke in the hallway on floor 3! My room is 312', channel: 'guest', isEmergency: true },
  ]);

  console.log('✅ Created alerts and messages');
  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📧 Demo Login Credentials:');
  console.log('  Admin:     admin@crisisgrid.demo / demo123456');
  console.log('  Staff:     staff@crisisgrid.demo / demo123456');
  console.log('  Guest:     guest@crisisgrid.demo / demo123456');
  console.log('  Responder: responder@crisisgrid.demo / demo123456');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
