const { GoogleGenerativeAI } = require('@google/generative-ai');

const EMERGENCY_KEYWORDS = {
  fire: ['fire', 'smoke', 'burning', 'flames', 'blaze', 'inferno'],
  medical: ['help', 'ambulance', 'heart attack', 'unconscious', 'bleeding', 'seizure', 'not breathing', 'overdose'],
  violence: ['attack', 'shooting', 'knife', 'fight', 'weapon', 'gun', 'bomb', 'explosion'],
  flood: ['flood', 'water', 'leak', 'pipe burst', 'overflow'],
  gas_leak: ['gas', 'smell', 'fumes', 'chemical'],
  stampede: ['crowd', 'crush', 'stampede', 'people running', 'rush'],
  structural: ['collapse', 'falling', 'structure', 'ceiling', 'floor cracking'],
};

const SENSOR_THRESHOLDS = {
  smoke: { warning: 40, critical: 70 },
  heat: { warning: 60, critical: 80 },
  gas: { warning: 30, critical: 60 },
  co2: { warning: 1000, critical: 2000 },
  flood: { warning: 20, critical: 50 },
};

const detectKeywords = (text) => {
  const lower = text.toLowerCase();
  const detected = {};
  for (const [type, words] of Object.entries(EMERGENCY_KEYWORDS)) {
    const matches = words.filter(w => lower.includes(w));
    if (matches.length > 0) detected[type] = matches;
  }
  return detected;
};

const calculateBaseConfidence = (sources) => {
  let confidence = 0;
  const sourceWeights = {
    sensor: 35,
    cctv: 25,
    panic_button: 20,
    staff_trigger: 20,
    sms: 10,
    satellite: 15,
    ai_detection: 30,
    manual: 40,
  };

  for (const source of sources) {
    confidence += (sourceWeights[source.type] || 10) * (source.confidence / 100);
  }
  return Math.min(confidence, 95);
};

const crossCorrelate = (sources, incidentType) => {
  const corroborations = [];
  const hasSensor = sources.some(s => s.type === 'sensor');
  const hasMessage = sources.some(s => s.type === 'sms');
  const hasCCTV = sources.some(s => s.type === 'cctv');
  const hasPanic = sources.some(s => s.type === 'panic_button');
  const hasStaff = sources.some(s => s.type === 'staff_trigger');

  if (incidentType === 'fire' && hasSensor && hasMessage) {
    corroborations.push({ boost: 25, reason: 'Smoke sensor + message keyword match confirms fire' });
  }
  if (incidentType === 'stampede' && hasCCTV && hasMessage) {
    corroborations.push({ boost: 20, reason: 'CCTV crowd anomaly + distress message confirms stampede risk' });
  }
  if (incidentType === 'medical' && hasPanic && hasMessage) {
    corroborations.push({ boost: 20, reason: 'Panic button + medical keywords confirm medical emergency' });
  }
  if (hasStaff) {
    corroborations.push({ boost: 15, reason: 'Staff confirmation adds credibility' });
  }
  if (sources.length >= 3) {
    corroborations.push({ boost: 10, reason: 'Multiple independent sources corroborate incident' });
  }

  const totalBoost = corroborations.reduce((sum, c) => sum + c.boost, 0);
  return { boost: totalBoost, corroborations };
};

const determineSeverity = (type, confidence, sourceCount) => {
  if (confidence >= 80 || ['fire', 'stampede', 'structural', 'violence'].includes(type)) {
    if (confidence >= 90) return 'critical';
    if (confidence >= 70) return 'high';
    if (confidence >= 50) return 'medium';
    return 'low';
  }
  if (sourceCount >= 3) return 'high';
  if (sourceCount >= 2) return 'medium';
  return 'low';
};

const verifyWithGemini = async (incidentData) => {
  try {
    if (!process.env.GEMINI_API_KEY) throw new Error('No Gemini key');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
You are an emergency response AI verification system. Analyze this incident and determine severity.

Incident Type: ${incidentData.type}
Sources: ${JSON.stringify(incidentData.sources)}
Location: ${JSON.stringify(incidentData.location)}
Initial message: "${incidentData.description || ''}"

Respond with ONLY a JSON object:
{
  "confidence": <0-100>,
  "severity": "<critical|high|medium|low>",
  "reasoning": "<brief explanation>",
  "recommended_actions": ["action1", "action2", "action3"],
  "false_alarm_probability": <0-100>
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    throw new Error('Invalid Gemini response');
  } catch (err) {
    return null;
  }
};

const verifyIncident = async (incidentData) => {
  const { type, sources = [], description = '' } = incidentData;

  // Step 1: Keyword detection
  const keywords = detectKeywords(description);

  // Step 2: Base confidence from sources
  let confidence = calculateBaseConfidence(sources);

  // Step 3: Cross-correlation boost
  const { boost, corroborations } = crossCorrelate(sources, type);
  confidence = Math.min(confidence + boost, 98);

  // Step 4: Keyword corroboration
  if (keywords[type] && keywords[type].length > 0) confidence = Math.min(confidence + 10, 98);

  // Step 5: Try Gemini for enrichment
  const geminiResult = await verifyWithGemini(incidentData);
  if (geminiResult) {
    confidence = Math.round((confidence + geminiResult.confidence) / 2);
  }

  const severity = geminiResult?.severity || determineSeverity(type, confidence, sources.length);

  const reasoning = geminiResult?.reasoning ||
    `Detected via ${sources.map(s => s.type).join(', ')}. ` +
    corroborations.map(c => c.reason).join('. ') +
    (keywords[type] ? ` Keywords detected: ${keywords[type].join(', ')}.` : '');

  const recommendedActions = geminiResult?.recommended_actions || getDefaultActions(type);

  return {
    confidence: Math.round(confidence),
    severity,
    reasoning,
    recommendedActions,
    keywords: Object.keys(keywords),
    corroborations,
    geminiEnhanced: !!geminiResult,
    verifiedAt: new Date(),
  };
};

const getDefaultActions = (type) => {
  const actions = {
    fire: ['Activate fire suppression system', 'Alert fire station', 'Begin evacuation via emergency exits', 'Notify all guests and staff'],
    medical: ['Dispatch ambulance immediately', 'Share room/zone location', 'Alert on-site first aid team', 'Clear path for medical personnel'],
    violence: ['Silent police alert', 'Lock down affected zones', 'Restrict access silently', 'Notify security team'],
    flood: ['Block basement exits', 'Route guests to upper floors', 'Alert maintenance team', 'Notify civil authorities'],
    gas_leak: ['Shut off gas supply', 'Evacuate affected zones', 'Alert fire department', 'No electrical switches in zone'],
    stampede: ['Deploy crowd management team', 'Open all emergency exits', 'Halt entry to venue', 'Alert police for crowd control'],
    structural: ['Evacuate building immediately', 'Alert structural engineers', 'Notify fire department', 'Restrict access to affected area'],
  };
  return actions[type] || ['Alert emergency services', 'Begin evacuation protocol', 'Notify management', 'Document incident'];
};

module.exports = { verifyIncident, detectKeywords, EMERGENCY_KEYWORDS };
