import { AssessmentResult, Language } from '@/types';
import { assessScam } from '@/engine/scamRules';

export const SCAN_WEBHOOK_URL = 'https://keenn.app.n8n.cloud/webhook/kural-kavasam-uae';
export const SCANS_STORAGE_KEY = 'kural_kavasam_uae_scans';

export type ScanRiskLevel = 'Low' | 'Medium' | 'High';
export type ThreatCategory = 'delivery' | 'uaepass' | 'banking' | 'phishing';
export type SafetyStatus = 'safe' | 'caution' | 'danger';
export type ScanUserType = 'UAE SME & Trader' | 'Individual / Tourist';
export type ScanChannel = 'Screenshot / QR Code' | 'Voice Call Transcript' | 'SMS / Message';

export interface ScanRequestMetadata {
  userType: ScanUserType;
  channel: ScanChannel;
}

const DEFAULT_SCAN_METADATA: ScanRequestMetadata = {
  userType: 'Individual / Tourist',
  channel: 'SMS / Message',
};

/** Remove line breaks, normalize whitespace, and cap outbound content at 350 characters. */
export function sanitizeScanMessage(message: string): string {
  const normalized = message.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  return Array.from(normalized).slice(0, 350).join('');
}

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

export const SCAN_CACHE_STORAGE_KEY = 'kural_kavasam_uae_scan_cache';
const SCAN_CACHE_LIMIT = 100;

const cacheKey = (message: string, language: Language, metadata: ScanRequestMetadata) =>
  `${language}|${metadata.userType}|${metadata.channel}|${sanitizeScanMessage(message)}`;

function readCache(): Record<string, ScanVerdict> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SCAN_CACHE_STORAGE_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, ScanVerdict>)
      : {};
  } catch {
    return {};
  }
}

/** A live answer saved earlier for exactly this message in this language, if any. */
export function readCachedVerdict(
  message: string,
  language: Language,
  metadata: ScanRequestMetadata = DEFAULT_SCAN_METADATA,
): ScanVerdict | null {
  const saved = readCache()[cacheKey(message, language, metadata)];
  return saved && typeof saved.riskScore === 'number' ? saved : null;
}

/** Keeps a live answer so the same message is not sent to the workflow twice. */
function saveCachedVerdict(
  message: string,
  language: Language,
  metadata: ScanRequestMetadata,
  verdict: ScanVerdict,
) {
  try {
    const cache = readCache();
    const key = cacheKey(message, language, metadata);
    delete cache[key];
    cache[key] = verdict;
    const keys = Object.keys(cache);
    for (const oldKey of keys.slice(0, Math.max(0, keys.length - SCAN_CACHE_LIMIT))) delete cache[oldKey];
    localStorage.setItem(SCAN_CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Storage is full or blocked: the scan still works, it is just not remembered
  }
}

/**
 * Sends the message to the live scam-check service. A message that already got a live
 * answer in the same language is answered from the saved copy without a new request. Any answer that carries a verdict
 * counts as live; the built-in rules step in only when the request fails or the
 * service answers without a verdict.
 */
export async function runScan(
  message: string,
  language: Language,
  metadata: ScanRequestMetadata = DEFAULT_SCAN_METADATA,
): Promise<ScanRecord> {
  const cleanMessage = sanitizeScanMessage(message);
  const saved = readCachedVerdict(cleanMessage, language, metadata);
  if (saved) {
    return { ...saved, userMessage: cleanMessage, id: newId(), timestamp: Date.now(), language, engine: 'live' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(SCAN_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: cleanMessage,
        language,
        user_type: metadata.userType,
        channel: metadata.channel,
      }),
      signal: controller.signal,
    });
    const body = await response.text();
    let verdict: ScanVerdict;
    try {
      verdict = parseWebhookResponse(body, cleanMessage);
    } catch (parseError) {
      throw new Error(
        response.ok
          ? `${parseError instanceof Error ? parseError.message : 'Unreadable answer'} Answer received: ${body.slice(0, 300) || '(empty)'}`
          : `The n8n workflow answered with error ${response.status}: ${body.slice(0, 300) || '(empty)'}`,
      );
    }
    saveCachedVerdict(cleanMessage, language, metadata, verdict);
    // The card quotes exactly what was scanned, whatever the workflow echoes back
    return { ...verdict, userMessage: cleanMessage, id: newId(), timestamp: Date.now(), language, engine: 'live' };
  } catch (error) {
    const reason =
      error instanceof DOMException && error.name === 'AbortError'
        ? 'The n8n workflow did not answer within 45 seconds.'
        : error instanceof Error
        ? error.message
        : String(error);
    console.error(`[Kural Kavasam] POST ${SCAN_WEBHOOK_URL} failed, using built-in rules instead.`, reason, error);
    return { ...localToScan(assessScam(cleanMessage, language), language), id: newId(), fallbackReason: reason };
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

export type VoiceLanguage = 'en' | 'ar' | 'hi' | 'ur' | 'tl';

export const VOICE_LANGUAGES: Array<{ code: VoiceLanguage; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'ur', label: 'اردو (Urdu)' },
  { code: 'tl', label: 'Tagalog' },
];

const VOICE_LEVEL: Record<VoiceLanguage, Record<ScanRiskLevel, string>> = {
  en: { High: 'High Risk', Medium: 'Medium Risk', Low: 'Low Risk' },
  ar: { High: 'خطورة عالية', Medium: 'خطورة متوسطة', Low: 'خطورة منخفضة' },
  hi: { High: 'उच्च जोखिम', Medium: 'मध्यम जोखिम', Low: 'कम जोखिम' },
  ur: { High: 'زیادہ خطرہ', Medium: 'درمیانہ خطرہ', Low: 'کم خطرہ' },
  tl: { High: 'Mataas na panganib', Medium: 'Katamtamang panganib', Low: 'Mababang panganib' },
};

const VOICE_SCAM_TYPE: Record<ThreatCategory, Record<VoiceLanguage, string>> = {
  delivery: {
    en: 'delivery and customs fee scam',
    ar: 'احتيال رسوم التوصيل والجمارك',
    hi: 'डिलीवरी और कस्टम शुल्क की धोखाधड़ी',
    ur: 'ڈیلیوری اور کسٹم فیس کا فراڈ',
    tl: 'scam sa delivery at customs fee',
  },
  uaepass: {
    en: 'UAE Pass and government impersonation scam',
    ar: 'احتيال انتحال الهوية الرقمية والجهات الحكومية',
    hi: 'यूएई पास और सरकारी विभाग के नाम पर धोखाधड़ी',
    ur: 'یو اے ای پاس اور سرکاری ادارے کے نام پر فراڈ',
    tl: 'scam na nagpapanggap na UAE Pass o ahensya ng gobyerno',
  },
  banking: {
    en: 'bank impersonation scam',
    ar: 'احتيال انتحال صفة البنك',
    hi: 'बैंक के नाम पर धोखाधड़ी',
    ur: 'بینک کے نام پر فراڈ',
    tl: 'scam na nagpapanggap na bangko',
  },
  phishing: {
    en: 'phishing scam',
    ar: 'احتيال تصيّد',
    hi: 'फ़िशिंग धोखाधड़ी',
    ur: 'فشنگ فراڈ',
    tl: 'phishing scam',
  },
};

/**
 * Standard spoken warning and safe steps in the listener's own language. Used when the
 * listener's language differs from the language the scan answer was written in.
 */
function standardVoiceAlert(scan: ScanRecord, lang: VoiceLanguage): string {
  const level = VOICE_LEVEL[lang][scan.riskLevel];
  const n = scan.riskScore;
  const category = scan.riskLevel === 'Low' ? null : threatCategoryOf(scan);
  const type = category ? VOICE_SCAM_TYPE[category][lang] : null;
  if (scan.riskLevel === 'Low') {
    return {
      en: `Scan result. ${level}, risk score ${n} out of 100. No warning signs were found in this message. Still, never share one-time passwords or card details.`,
      ar: `نتيجة الفحص. ${level}، درجة الخطورة ${n} من مئة. لم تُرصد علامات تحذير في هذه الرسالة. مع ذلك لا تشارك رمز التحقق أو بيانات البطاقة أبداً.`,
      hi: `जांच का परिणाम। ${level}, जोखिम स्कोर 100 में से ${n}। इस संदेश में कोई चेतावनी संकेत नहीं मिला। फिर भी ओटीपी या कार्ड की जानकारी कभी किसी को न बताएं।`,
      ur: `جانچ کا نتیجہ۔ ${level}، خطرے کا اسکور 100 میں سے ${n}۔ اس پیغام میں کوئی انتباہی علامت نہیں ملی۔ پھر بھی او ٹی پی یا کارڈ کی معلومات کبھی کسی کو نہ بتائیں۔`,
      tl: `Resulta ng scan. ${level}, risk score ${n} sa 100. Walang nakitang babala sa mensaheng ito. Gayunpaman, huwag kailanman ibigay ang OTP o detalye ng card.`,
    }[lang];
  }
  if (lang === 'hi') {
    const severity = scan.riskLevel === 'High' ? 'उच्च' : 'मध्यम';
    return `सावधान! यह एक ${severity} जोखिम वाला यूएई साइबर घोटाला है। किसी भी संदिग्ध लिंक पर क्लिक न करें और अपना ओटीपी या बैंक विवरण साझा न करें। जोखिम स्कोर ${n} प्रतिशत है। सुरक्षित कदम: तुरंत दुबई पुलिस ई-क्राइम 901 पर रिपोर्ट करें।`;
  }
  if (lang === 'ur') {
    const severity = scan.riskLevel === 'High' ? 'زیادہ' : 'درمیانہ';
    return `خبردار! یہ متحدہ عرب امارات کا ${severity} خطرے والا سائبر فراڈ ہے۔ کسی مشکوک لنک پر کلک نہ کریں اور اپنا او ٹی پی یا بینک کی معلومات شیئر نہ کریں۔ خطرے کا اسکور ${n} فیصد ہے۔ محفوظ قدم: فوری طور پر دبئی پولیس ای کرائم 901 پر اطلاع دیں۔`;
  }
  if (lang === 'tl') {
    const severity = scan.riskLevel === 'High' ? 'high-risk' : 'medium-risk';
    return `Babala! Ito ay isang ${severity} UAE cyber scam. Huwag mag-click sa kahina-hinalang link at huwag ibigay ang iyong OTP o detalye ng bangko. Risk score: ${n}%. Ligtas na hakbang: i-report agad sa Dubai Police eCrime 901.`;
  }
  if (lang === 'ar') {
    return `تحذير. ${level}، درجة الخطورة ${n} من مئة. ${type ? `يبدو هذا ${type}. ` : ''}لا تضغط على أي رابط. لا تشارك رمز التحقق أو بيانات البطاقة أو الهوية الإماراتية، ولا تدفع أي مبلغ. تحقق فقط من الموقع أو التطبيق الرسمي. للإبلاغ اتصل بشرطة دبي على 901 أو بخدمة أمان أبوظبي على 800 2626.`;
  }
  return `Warning. ${level}, risk score ${n} out of 100. ${type ? `This looks like a ${type}. ` : ''}Do not click any link. Do not share one-time passwords, card details or your Emirates ID, and do not pay. Check only on the official website or app. To report, call Dubai Police eCrime on 901 or Abu Dhabi Aman on 800 2626.`;
}

/**
 * What the voice alert says. In the language the scan was made in: the risk score and
 * scam type, why it is a scam, then the first safe action. In any other listener
 * language: the standard warning and safe steps in that language.
 */
export function voiceAlertText(scan: ScanRecord, voiceLanguage: VoiceLanguage = scan.language): string {
  if (voiceLanguage !== scan.language) return standardVoiceAlert(scan, voiceLanguage);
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

export interface OfficialPortal {
  domain: string;
  name: { en: string; ar: string };
}

/** Verified UAE portals, with the entities in a message that point to each one. */
const OFFICIAL_PORTALS: Array<OfficialPortal & { pattern: RegExp }> = [
  { domain: 'salik.ae', name: { en: 'Salik', ar: 'سالك' }, pattern: /\bsalik\b|\btoll\b/i },
  {
    domain: 'rta.ae',
    name: { en: 'Roads and Transport Authority', ar: 'هيئة الطرق والمواصلات' },
    pattern: /\brta\b|roads?\s+and\s+transport\s+authority|\bparking\b/i,
  },
  {
    domain: 'ecrime.ae',
    name: { en: 'Dubai Police eCrime', ar: 'الجرائم الإلكترونية - شرطة دبي' },
    pattern: /\bcid\b|e[\s-]*crime|cybercrime/i,
  },
  {
    domain: 'dubaipolice.gov.ae',
    name: { en: 'Dubai Police', ar: 'شرطة دبي' },
    pattern: /dubai\s+police/i,
  },
  {
    domain: 'ecrime.ae',
    name: { en: 'Dubai Police eCrime', ar: 'الجرائم الإلكترونية - شرطة دبي' },
    pattern: /\bpolice\b/i,
  },
  {
    domain: 'emiratespost.ae',
    name: { en: 'Emirates Post', ar: 'بريد الإمارات' },
    pattern: /emirates[\s-]*post|parcel|courier|customs|delivery|shipment/i,
  },
  { domain: 'uaepass.ae', name: { en: 'UAE PASS', ar: 'الهوية الرقمية' }, pattern: /uae[\s-]*pass|digital id|biometric/i },
  {
    domain: 'invest.dubai.ae',
    name: { en: 'Invest in Dubai', ar: 'استثمر في دبي' },
    pattern: /\bded\b|trade\s+licen[cs]e/i,
  },
  {
    domain: 'tax.gov.ae',
    name: { en: 'Federal Tax Authority', ar: 'الهيئة الاتحادية للضرائب' },
    pattern: /\bfta\b|\bvat\b|value[\s-]*added tax/i,
  },
  {
    domain: 'centralbank.ae',
    name: { en: 'Central Bank of the UAE', ar: 'مصرف الإمارات المركزي' },
    pattern: /central[\s-]*bank|\bcbuae\b|\bbank\b.{0,40}\bkyc\b|\bkyc\b.{0,40}\bbank\b/i,
  },
];
const REPORTING_PORTAL = OFFICIAL_PORTALS.find((portal) => portal.domain === 'ecrime.ae')!;

export interface DomainXray {
  /** Every web address found in the message; official is true only for .ae and .gov.ae addresses */
  links: Array<{ host: string; official: boolean }>;
  /** The verified UAE portal to use instead */
  portal: OfficialPortal;
  /** False when the message names no known authority, so the portal is the reporting one */
  portalMatched: boolean;
}

const LINK_PATTERN = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi;

/** Checks every link in a message against the official .ae / .gov.ae endings. */
export function domainXray(message: string): DomainXray {
  const hosts = new Set<string>();
  for (const match of message.match(LINK_PATTERN) ?? []) {
    hosts.add(match.replace(/^https?:\/\//i, '').replace(/^www\./i, '').toLowerCase());
  }
  const matched = OFFICIAL_PORTALS.find((portal) => portal.pattern.test(message));
  const { domain, name } = matched ?? REPORTING_PORTAL;
  return {
    links: [...hosts].map((host) => ({ host, official: host.endsWith('.ae') })),
    portal: { domain, name },
    portalMatched: Boolean(matched),
  };
}
