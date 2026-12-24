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
  /** Why the live service could not answer, when the built-in rules stepped in */
  fallbackReason?: string;
}

const clampScore = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

const asStrings = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((x): x is string => typeof x === 'string' && x.trim() !== '');
  }
  return typeof value === 'string' && value.trim() !== '' ? [value] : [];
};

const asText = (value: unknown): string => (typeof value === 'string' ? value : '');

const VERDICT_KEYS = ['risk_score', 'riskScore', 'risk_level', 'riskLevel'];
const WRAPPER_KEYS = ['output', 'json', 'data', 'body', 'result', 'response', 'text', 'content', 'message'];

/** Reads text that holds JSON, also when it sits in a code fence or between other words. */
function parseJsonText(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.search(/[{[]/);
    const end = Math.max(trimmed.lastIndexOf('}'), trimmed.lastIndexOf(']'));
    if (start === -1 || end <= start) return undefined;
    try {
      return JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      return undefined;
    }
  }
}

/** Finds the verdict object however deep n8n wrapped it (array, output, json, text...). */
function findVerdict(value: unknown, depth = 0): Record<string, unknown> | null {
  if (depth > 8 || value === null || value === undefined) return null;
  if (typeof value === 'string') return findVerdict(parseJsonText(value), depth + 1);
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findVerdict(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (typeof value !== 'object') return null;
  const obj = value as Record<string, unknown>;
  if (VERDICT_KEYS.some((key) => key in obj)) return obj;
  const keys = [...WRAPPER_KEYS, ...Object.keys(obj).filter((key) => !WRAPPER_KEYS.includes(key))];
  for (const key of keys) {
    const found = findVerdict(obj[key], depth + 1);
    if (found) return found;
  }
  return null;
}

const pick = (obj: Record<string, unknown>, ...keys: string[]): unknown => {
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) return obj[key];
  }
  return undefined;
};

/** Reads the webhook answer: a plain object, an array, an output wrapper or JSON text. */
export function parseWebhookResponse(payload: unknown, fallbackMessage: string): ScanVerdict {
  const obj = findVerdict(payload);
  if (!obj) throw new Error('The scam-check service answered without a risk score or risk level.');
  const scoreValue = pick(obj, 'risk_score', 'riskScore');
  const rawScore =
    typeof scoreValue === 'number'
      ? scoreValue
      : typeof scoreValue === 'string' && scoreValue.trim() !== ''
      ? Number(scoreValue.replace('%', '').trim())
      : NaN;
  const rawLevel = asText(pick(obj, 'risk_level', 'riskLevel')).trim().toLowerCase();

  let riskLevel: ScanRiskLevel;
  if (rawLevel.startsWith('high') || rawLevel.startsWith('medium') || rawLevel.startsWith('low')) {
    riskLevel = rawLevel.startsWith('high') ? 'High' : rawLevel.startsWith('medium') ? 'Medium' : 'Low';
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
    userMessage: asText(pick(obj, 'user_message', 'userMessage')) || fallbackMessage,
    riskLevel,
    riskScore,
    reason: asText(pick(obj, 'reason', 'explanation')),
    warningIndicators: asStrings(pick(obj, 'warning_indicators', 'warningIndicators')),
    safeActions: asStrings(pick(obj, 'safe_actions', 'safeActions')),
    retrievedSources: asStrings(pick(obj, 'retrieved_sources', 'retrievedSources')),
    uncertaintyNotes: asText(pick(obj, 'uncertainty_notes', 'uncertaintyNotes')),
  };
}

/** Gauge value for the dashboard: the scam risk of the latest scan, 0 before any scan. */
export const currentRiskScore = (scans: ScanRecord[]) => scans[0]?.riskScore ?? 0;

/** Gauge colour: follows the risk level of the latest scan, safe before any scan. */
export const currentRiskStatus = (scans: ScanRecord[]): SafetyStatus => {
  const level = scans[0]?.riskLevel;
  return level === 'High' ? 'danger' : level === 'Medium' ? 'caution' : 'safe';
};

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

/**
 * Sends the message to the live scam-check service. Any answer that carries a verdict
 * counts as live; the built-in rules step in only when the request fails or the
 * service answers without a verdict.
 */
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
    const body = await response.text();
    let verdict: ScanVerdict;
    try {
      verdict = parseWebhookResponse(body, message);
    } catch (parseError) {
      throw new Error(
        response.ok
          ? `${parseError instanceof Error ? parseError.message : 'Unreadable answer'} Answer received: ${body.slice(0, 300) || '(empty)'}`
          : `The n8n workflow answered with error ${response.status}: ${body.slice(0, 300) || '(empty)'}`,
      );
    }
    // The card quotes exactly what was scanned, whatever the workflow echoes back
    return { ...verdict, userMessage: message, id: newId(), timestamp: Date.now(), language, engine: 'live' };
  } catch (error) {
    const reason =
      error instanceof DOMException && error.name === 'AbortError'
        ? 'The n8n workflow did not answer within 45 seconds.'
        : error instanceof Error
        ? error.message
        : String(error);
    console.error(`[Kural Kavasam] POST ${SCAN_WEBHOOK_URL} failed, using built-in rules instead.`, reason, error);
    return { ...localToScan(assessScam(message, language), language), id: newId(), fallbackReason: reason };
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

/** A scan is read aloud automatically from this scam risk upwards, or when rated Medium or High. */
export const VOICE_ALERT_MIN_RISK = 40;
export const shouldVoiceAlert = (scan: Pick<ScanVerdict, 'riskScore' | 'riskLevel'>) =>
  scan.riskScore >= VOICE_ALERT_MIN_RISK || scan.riskLevel !== 'Low';

/** Number on the bell: every High or Medium risk scan in the alert history. */
export const detectedScamCount = (scans: ScanRecord[]) =>
  scans.filter((scan) => scan.riskLevel !== 'Low').length;

export const riskLevelLabel = (level: ScanRiskLevel, language: Language) =>
  language === 'ar'
    ? { High: 'خطورة عالية', Medium: 'خطورة متوسطة', Low: 'خطورة منخفضة' }[level]
    : `${level} Risk`;

/** Verdict wording on badges: a Low risk scan reads "Safe". */
export const verdictLabel = (level: ScanRiskLevel, language: Language) =>
  level === 'Low' ? (language === 'ar' ? 'آمن' : 'Safe') : riskLevelLabel(level, language);

const SCAM_TYPE: Record<ThreatCategory, { en: string; ar: string }> = {
  delivery: { en: 'delivery and customs fee scam', ar: 'احتيال رسوم التوصيل والجمارك' },
  uaepass: { en: 'UAE Pass and government impersonation scam', ar: 'احتيال انتحال الهوية الرقمية والجهات الحكومية' },
  banking: { en: 'bank impersonation scam', ar: 'احتيال انتحال صفة البنك' },
  phishing: { en: 'phishing scam', ar: 'احتيال تصيّد' },
};

/** Scam type named in the voice alert; none for a message that looks safe. */
export function scamTypeLabel(scan: ScanRecord, language: Language): string | null {
  if (scan.riskLevel === 'Low') return null;
  const category = threatCategoryOf(scan);
  return category ? SCAM_TYPE[category][language === 'ar' ? 'ar' : 'en'] : null;
}

/** Short warning line for an alert card: the first warning signs, or the reason. */
export const warningSummary = (scan: ScanRecord) =>
  scan.warningIndicators.slice(0, 2).join(' · ') || scan.reason;

const sentence = (text: string) => text.trim().replace(/[.!?؟،\s]+$/u, '');

/**
 * What the voice alert says, in the language the scan was made in:
 * the risk score and scam type, why it is a scam, then the first safe action.
 */
export function voiceAlertText(scan: ScanRecord): string {
  const ar = scan.language === 'ar';
  const risky = scan.riskLevel !== 'Low';
  const type = scamTypeLabel(scan, scan.language);
  const signs = scan.warningIndicators.slice(0, 3).map(sentence).filter(Boolean);
  const action = scan.safeActions[0];
  const parts = ar
    ? [
        `${risky ? 'تحذير' : 'نتيجة الفحص'}. ${riskLevelLabel(scan.riskLevel, 'ar')}، درجة الخطورة ${scan.riskScore} من مئة`,
        type && `يبدو هذا ${type}`,
        scan.reason && (risky ? `سبب اعتباره احتيالاً: ${sentence(scan.reason)}` : sentence(scan.reason)),
        signs.length > 0 && `علامات التحذير: ${signs.join('، ')}`,
        action && `ما عليك فعله الآن: ${sentence(action)}`,
      ]
    : [
        `${risky ? 'Warning' : 'Scan result'}. ${riskLevelLabel(scan.riskLevel, 'en')}, risk score ${scan.riskScore} out of 100`,
        type && `This looks like a ${type}`,
        scan.reason && (risky ? `Why it is a scam: ${sentence(scan.reason)}` : sentence(scan.reason)),
        signs.length > 0 && `Warning signs: ${signs.join('; ')}`,
        action && `What to do now: ${sentence(action)}`,
      ];
  return `${parts.filter(Boolean).join('. ')}.`;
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
