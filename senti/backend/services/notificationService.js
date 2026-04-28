const Alert = require('../models/Alert');

const ALERT_TEMPLATES = {
  fire: {
    en: { title: '🔥 FIRE EMERGENCY', message: 'Fire detected at {location}. Evacuate immediately via emergency exits. Do NOT use elevators.' },
    es: { title: '🔥 EMERGENCIA DE INCENDIO', message: 'Incendio detectado en {location}. Evacúe inmediatamente.' },
    fr: { title: '🔥 URGENCE INCENDIE', message: 'Incendie détecté à {location}. Évacuez immédiatement.' },
    ar: { title: '🔥 طارئ حريق', message: 'تم الكشف عن حريق في {location}. غادر فوراً عبر مخارج الطوارئ.' },
  },
  medical: {
    en: { title: '🚑 MEDICAL EMERGENCY', message: 'Medical emergency at {location}. Medical team has been alerted. Stay calm.' },
  },
  violence: {
    en: { title: '⚠️ SECURITY ALERT', message: 'Security incident in progress. Please stay in your room and lock your door. More info coming soon.' },
  },
  flood: {
    en: { title: '💧 FLOOD WARNING', message: 'Water emergency at {location}. Move to upper floors immediately. Avoid basement areas.' },
  },
  gas_leak: {
    en: { title: '☁️ GAS LEAK ALERT', message: 'Gas leak detected at {location}. Evacuate immediately. Do not operate electrical switches.' },
  },
  all_clear: {
    en: { title: '✅ ALL CLEAR', message: 'The emergency at {location} has been resolved. Venue is now safe. Thank you for your cooperation.' },
  },
};

const createIncidentAlert = async (incident, venue, targetAudience = 'all') => {
  const template = ALERT_TEMPLATES[incident.type] || ALERT_TEMPLATES.fire;
  const lang = 'en';
  const tmpl = template[lang] || template.en;
  const locationStr = `${venue.name}${incident.location?.zone ? ', ' + incident.location.zone : ''}${incident.location?.floor ? ', Floor ' + incident.location.floor : ''}`;

  const alert = await Alert.create({
    incidentId: incident._id,
    venueId: incident.venueId,
    type: getSeverityAlertType(incident.severity),
    channel: 'all',
    title: tmpl.title,
    message: tmpl.message.replace('{location}', locationStr),
    targetAudience,
    sentAt: new Date(),
    priority: getSeverityPriority(incident.severity),
    expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
    translations: buildTranslations(incident.type, locationStr),
  });

  return alert;
};

const getSeverityAlertType = (severity) => {
  if (['critical', 'high'].includes(severity)) return 'emergency';
  if (severity === 'medium') return 'warning';
  return 'info';
};

const getSeverityPriority = (severity) => {
  const map = { critical: 10, high: 8, medium: 5, low: 3 };
  return map[severity] || 5;
};

const buildTranslations = (type, location) => {
  const template = ALERT_TEMPLATES[type] || {};
  const translations = {};
  for (const [lang, tmpl] of Object.entries(template)) {
    if (lang !== 'en') {
      translations[lang] = {
        title: tmpl.title,
        message: tmpl.message.replace('{location}', location),
      };
    }
  }
  return translations;
};

module.exports = { createIncidentAlert, ALERT_TEMPLATES };
