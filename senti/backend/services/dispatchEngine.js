const Responder = require('../models/Responder');
const Assignment = require('../models/Assignment');
const Venue = require('../models/Venue');

const INCIDENT_RESPONDER_MAP = {
  fire: ['fire_fighter', 'first_aid', 'evacuation_officer'],
  medical: ['paramedic', 'first_aid'],
  violence: ['police', 'security'],
  flood: ['fire_fighter', 'evacuation_officer'],
  gas_leak: ['fire_fighter', 'evacuation_officer'],
  stampede: ['police', 'security', 'evacuation_officer'],
  structural: ['fire_fighter', 'evacuation_officer', 'police'],
  earthquake: ['fire_fighter', 'paramedic', 'police', 'evacuation_officer'],
  security_threat: ['police', 'security'],
  unknown: ['security', 'first_aid'],
};

const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const estimateETA = (distanceKm) => {
  const avgSpeedKmH = 60;
  return Math.ceil((distanceKm / avgSpeedKmH) * 60);
};

const findNearestResponders = async (incidentType, venue, count = 3) => {
  const requiredTypes = INCIDENT_RESPONDER_MAP[incidentType] || ['security'];
  const { lat, lng } = venue.location;

  const available = await Responder.find({
    type: { $in: requiredTypes },
    status: 'available',
    isOnDuty: true,
  }).populate('userId', 'name email');

  const ranked = available.map(r => {
    const dist = r.currentLocation?.lat && r.currentLocation?.lng
      ? haversineDistance(lat, lng, r.currentLocation.lat, r.currentLocation.lng)
      : 5 + Math.random() * 10;
    return { responder: r, distance: dist, eta: estimateETA(dist) };
  }).sort((a, b) => a.distance - b.distance);

  return ranked.slice(0, count);
};

const createAssignments = async (incidentId, responders) => {
  const assignments = [];
  for (const { responder, eta } of responders) {
    const assignment = await Assignment.create({
      incidentId,
      responderId: responder._id,
      teamName: `${responder.type.replace('_', ' ').toUpperCase()} Unit`,
      type: mapResponderToAssignmentType(responder.type),
      status: 'pending',
      eta,
      priority: 8,
    });
    await Responder.findByIdAndUpdate(responder._id, {
      status: 'responding',
      assignedIncident: incidentId,
      estimatedArrival: new Date(Date.now() + eta * 60000),
    });
    assignments.push(assignment);
  }
  return assignments;
};

const mapResponderToAssignmentType = (type) => {
  const map = {
    fire_fighter: 'fire_response',
    police: 'police_response',
    paramedic: 'medical',
    first_aid: 'medical',
    evacuation_officer: 'evacuation',
    security: 'security',
  };
  return map[type] || 'support';
};

const buildDispatchPayload = (incident, venue, assignments, rankedResponders) => {
  const { nearbyServices } = venue;
  return {
    incidentId: incident._id,
    incidentType: incident.type,
    severity: incident.severity,
    location: {
      address: venue.address,
      coordinates: venue.location,
      floor: incident.location?.floor,
      zone: incident.location?.zone,
      roomNumber: incident.location?.roomNumber,
    },
    venueName: venue.name,
    venueType: venue.type,
    assignedTeams: assignments.map((a, i) => ({
      assignmentId: a._id,
      type: a.type,
      teamName: a.teamName,
      eta: rankedResponders[i]?.eta || 'Unknown',
      distance: `${rankedResponders[i]?.distance.toFixed(1)} km`,
      status: a.status,
    })),
    emergencyContacts: {
      fire: nearbyServices?.fireStation,
      police: nearbyServices?.policeStation,
      ambulance: nearbyServices?.hospital,
    },
    evacuationRoutes: venue.evacuationRoutes,
    buildingLayout: {
      floors: venue.floors,
      capacity: venue.capacity,
      currentOccupancy: venue.currentOccupancy,
      zones: venue.zones,
    },
    dispatchedAt: new Date(),
  };
};

const dispatch = async (incident, io) => {
  try {
    const venue = await Venue.findById(incident.venueId);
    if (!venue) throw new Error('Venue not found');

    const ranked = await findNearestResponders(incident.type, venue, 4);
    const assignments = await createAssignments(incident._id, ranked);
    const payload = buildDispatchPayload(incident, venue, assignments, ranked);

    if (io) {
      io.to(`venue_${venue._id}`).emit('dispatch_update', payload);
      io.to('responders').emit('new_dispatch', payload);
    }

    return payload;
  } catch (err) {
    console.error('Dispatch error:', err.message);
    throw err;
  }
};

module.exports = { dispatch, findNearestResponders, haversineDistance };
