import { AssessmentResult, Language } from '@/types';
import { assessScam } from '@/engine/scamRules';

export const SCAN_WEBHOOK_URL = 'https://keenn.app.n8n.cloud/webhook/kural-kavasam-uae';
export const SCANS_STORAGE_KEY = 'kural_kavasam_uae_scans';

export type ScanRiskLevel = 'Low' | 'Medium' | 'High';
export type ThreatCategory = 'delivery' | 'uaepass' | 'banking' | 'phishing';
export type SafetyStatus = 'safe' | 'caution' | 'danger';

export interface ScanVerdict {
  userMessage: string;
  riskLevel: ScanRiskLevel;
  riskScore: number; // 0 to 100 scam risk
  reason: string;
  warningIndicators: string[];
  safeActions: string[];
  retrievedSources: string[];
  uncertaintyNotes: string;
}

export interface ScanRecord extends ScanVerdict {
  id: string;
  timestamp: number;
  language: Language;
  /** 'live' = answered by the online knowledge service, 'local' = built-in rules */
  engine: 'live' | 'local';
}

const clampScore = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

const asStrings = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((x): x is string => typeof x === 'string' && x.trim() !== '');
  }
  return typeof value === 'string' && value.trim() !== '' ? [value] : [];
};

const asText = (value: unknown): string => (typeof value === 'string' ? value : '');

function unwrap(payload: unknown): Record<string, unknown> {
  let value = payload;
  for (let depth = 0; depth < 5; depth++) {
    if (Array.isArray(value)) {
      value = value[0];
      continue;
    }
    if (typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        break;
      }
      continue;
    }
    if (value && typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      if ('risk_score' in obj || 'risk_level' in obj) return obj;
      const inner = obj['output'] ?? obj['json'] ?? obj['data'];
      if (inner === undefined) break;
      value = inner;
      continue;
    }
    break;
  }
  throw new Error('The scam-check service returned an unexpected answer.');
}

/** Reads the webhook answer, whether it is a plain object or wrapped in an array. */
export function parseWebhookResponse(payload: unknown, fallbackMessage: string): ScanVerdict {
  const obj = unwrap(payload);
  const rawScore = Number(obj['risk_score']);
  const rawLevel = asText(obj['risk_level']).trim().toLowerCase();

  let riskLevel: ScanRiskLevel;
  if (rawLevel === 'high' || rawLevel === 'medium' || rawLevel === 'low') {
    riskLevel = rawLevel === 'high' ? 'High' : rawLevel === 'medium' ? 'Medium' : 'Low';
  } else if (Number.isFinite(rawScore)) {
    riskLevel = rawScore >= 70 ? 'High' : rawScore >= 40 ? 'Medium' : 'Low';
  } else {
    throw new Error('The scam-check service returned no risk level.');
  }

  const riskScore = Number.isFinite(rawScore)
    ? clampScore(rawScore)
    : riskLevel === 'High'
    ? 90
    : riskLevel === 'Medium'
    ? 55
    : 10;

  return {
    userMessage: asText(obj['user_message']) || fallbackMessage,
    riskLevel,
    riskScore,
    reason: asText(obj['reason']),
    warningIndicators: asStrings(obj['warning_indicators']),
    safeActions: asStrings(obj['safe_actions']),
    retrievedSources: asStrings(obj['retrieved_sources']),
    uncertaintyNotes: asText(obj['uncertainty_notes']),
  };
}

/** Safety Score shown on the gauge: 100 minus the scam risk. */
export const safetyScoreFromRisk = (riskScore: number) => clampScore(100 - riskScore);

/** Gauge value for the dashboard: the latest scan decides, 100 before any scan. */
export const currentSafetyScore = (scans: ScanRecord[]) => {
  const latest = scans[0];
  return latest ? safetyScoreFromRisk(latest.riskScore) : 100;
};

export const safetyStatus = (safetyScore: number): SafetyStatus =>
  safetyScore >= 80 ? 'safe' : safetyScore >= 40 ? 'caution' : 'danger';

const CATEGORY_PATTERNS: Array<[ThreatCategory, RegExp]> = [
  ['delivery', /emirates[\s-]*post|delivery|courier|customs|parcel|shipment|aramex/i],
  ['uaepass', /uae[\s-]*pass|emirates[\s-]*id|digital id|gov/i],
  ['banking', /bank|kyc/i],
];

/**
 * UAE threat category of a scan. The message decides first, then the knowledge
 * sources the service retrieved; risky scans that match neither are general phishing.
 */
export function threatCategoryOf(
  scan: Pick<ScanVerdict, 'userMessage' | 'retrievedSources' | 'riskLevel'>,
): ThreatCategory | null {
  for (const text of [scan.userMessage, scan.retrievedSources.join(' ')]) {
    for (const [category, pattern] of CATEGORY_PATTERNS) {
      if (pattern.test(text)) return category;
    }
  }
  return scan.riskLevel === 'Low' ? null : 'phishing';
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Turns a check made by the built-in rules into the same record shape. */
export function localToScan(assessment: AssessmentResult, language: Language): ScanRecord {
  return {
    id: assessment.id,
    timestamp: assessment.timestamp,
    language,
    engine: 'local',
    userMessage: assessment.rawInput,
    riskLevel:
      assessment.riskLevel === 'high' ? 'High' : assessment.riskLevel === 'medium' ? 'Medium' : 'Low',
    riskScore: clampScore(assessment.riskScore),
    reason: assessment.whyItMatters,
    warningIndicators: assessment.detectedIndicators.map((i) => `${i.title}: ${i.detail}`),
    safeActions: assessment.safeNextSteps,
    retrievedSources: [],
    uncertaintyNotes: assessment.disclaimer,
  };
}

/** Sends the message to the live scam-check service; falls back to built-in rules if unreachable. */
export async function runScan(message: string, language: Language): Promise<ScanRecord> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(SCAN_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Scam-check service failed [${response.status}]`);
    const verdict = parseWebhookResponse(await response.json(), message);
    return { ...verdict, id: newId(), timestamp: Date.now(), language, engine: 'live' };
  } catch (error) {
    console.error('Live scam check failed, using built-in rules instead:', error);
    return { ...localToScan(assessScam(message, language), language), id: newId() };
  } finally {
    clearTimeout(timer);
  }
}

export function relativeTime(timestamp: number, now: number, language: Language): string {
  const minutes = Math.floor(Math.max(0, now - timestamp) / 60000);
  const ar = language === 'ar';
  if (minutes < 1) return ar ? 'الآن' : 'just now';
  if (minutes < 60) return ar ? `منذ ${minutes} د` : `${minutes} min${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return ar ? `منذ ${hours} س` : `${hours} hr${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return ar ? `منذ ${days} يوم` : `${days} day${days === 1 ? '' : 's'} ago`;
}

export function buildEcrimeReport(scan: ScanRecord): string {
  const list = (items: string[]) => (items.length ? items.map((i) => `  - ${i}`).join('\n') : '  - None');
  return [
    'UAE eCRIME INCIDENT REPORT',
    'Prepared with Kural Kavasam UAE',
    '',
    `Reference: KK-${scan.id.toUpperCase()}`,
    `Date and time of scan: ${new Date(scan.timestamp).toLocaleString('en-GB')}`,
    '',
    'SUSPICIOUS MESSAGE RECEIVED',
    scan.userMessage,
    '',
    'ASSESSMENT',
    `Risk level: ${scan.riskLevel} (risk score ${scan.riskScore}/100)`,
    `Explanation: ${scan.reason || 'Not provided'}`,
    '',
    'WARNING INDICATORS',
    list(scan.warningIndicators),
    '',
    'UAE KNOWLEDGE SOURCES CHECKED',
    list(scan.retrievedSources),
    '',
    'WHERE TO SUBMIT THIS REPORT',
    '  - Dubai Police eCrime: www.ecrime.ae or call 901',
    '  - Abu Dhabi Police Aman service: 800 2626',
    '  - Emergency: 999',
  ].join('\n');
}

export function familyAlertUrl(scan: ScanRecord): string {
  const text =
    scan.language === 'ar'
      ? `⚠️ تنبيه احتيال من كورال كافاسام الإمارات\nوصلتني هذه الرسالة وتم تقييمها بمستوى خطورة ${scan.riskScore}/100:\n"${scan.userMessage}"\nلا تضغط على أي رابط ولا تشارك رمز OTP أو بيانات البطاقة. للإبلاغ: شرطة دبي 901 أو أمان 8002626.`
      : `⚠️ Scam warning from Kural Kavasam UAE\nI received this message and it was rated ${scan.riskLevel} risk (${scan.riskScore}/100):\n"${scan.userMessage}"\nDo not click any link or share OTPs or card details. To report: Dubai Police eCrime 901 or Abu Dhabi Aman 800 2626.`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** A scan is read aloud automatically from this scam risk upwards. */
export const VOICE_ALERT_MIN_RISK = 40;
export const shouldVoiceAlert = (riskScore: number) => riskScore >= VOICE_ALERT_MIN_RISK;

/** High and Medium risk scans made after the timeline was last opened. */
export const unreadAlertCount = (scans: ScanRecord[], lastSeenAt: number) =>
  scans.filter((scan) => scan.riskLevel !== 'Low' && scan.timestamp > lastSeenAt).length;

export const riskLevelLabel = (level: ScanRiskLevel, language: Language) =>
  language === 'ar'
    ? { High: 'خطورة عالية', Medium: 'خطورة متوسطة', Low: 'خطورة منخفضة' }[level]
    : `${level} Risk`;

/** What the voice alert says, in the language the scan was made in. */
export function voiceAlertText(scan: ScanRecord): string {
  const opening =
    scan.language === 'ar'
      ? `${scan.riskLevel === 'Low' ? 'نتيجة الفحص' : 'تحذير'}. ${riskLevelLabel(scan.riskLevel, 'ar')}. درجة الخطورة ${scan.riskScore} من مئة`
      : `${scan.riskLevel === 'Low' ? 'Scan result' : 'Warning'}. ${riskLevelLabel(scan.riskLevel, 'en')}. Risk score ${scan.riskScore} out of 100`;
  return [opening, scan.reason, ...scan.safeActions].filter(Boolean).join('. ');
}

const SOURCE_ARTICLES: Array<[string, RegExp]> = [
  ['kb_delivery_customs', /emirates[\s_-]*post|delivery|courier|customs|parcel|shipment|aramex/i],
  ['kb_government_authority', /uae[\s_-]*pass|emirates[\s_-]*id|police|gov|authority|fine|icp|tdra/i],
  ['kb_bank_impersonation', /bank|kyc|otp|card|cbuae/i],
  ['kb_job_visa_fraud', /job|visa|recruit|employment/i],
  ['kb_investment_crypto', /invest|crypto|trading|forex/i],
  ['kb_digital_payment_fraud', /payment|wallet|refund|qr/i],
];

/** Knowledge Centre article that explains a retrieved source, if one fits. */
export function knowledgeArticleForSource(source: string): string | null {
  return SOURCE_ARTICLES.find(([, pattern]) => pattern.test(source))?.[0] ?? null;
}
