import { AssessmentResult, DetectedIndicator, Language, PresetScenario, RiskLevel, ScamCategory } from '../types';

interface RuleDefinition {
  id: string;
  category: ScamCategory;
  severity: 'high' | 'medium' | 'low';
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  regexList: RegExp[];
  score: number;
}

const RULES: RuleDefinition[] = [
  // 1. OTP / Credential Theft (Always high risk)
  {
    id: 'otp_request',
    category: 'phishing_credentials',
    severity: 'high',
    titleEn: 'Request for OTP, PIN, or Password',
    titleAr: 'طلب رمز التحقق (OTP) أو الرقم السري أو كلمة المرور',
    detailEn: 'The message or caller is asking for a one-time password (OTP), security code, PIN, or banking password. Legitimate UAE banks and government entities never ask for this information over call, SMS, or WhatsApp.',
    detailAr: 'الرسالة أو المتصل يطلب رمز التحقق لمرة واحدة (OTP) أو الرقم السري أو كلمة المرور. الجهات الحكومية والمصارف الإماراتية الرسمية لا تطلب هذه البيانات مطلقاً عبر الهاتف أو الرسائل.',
    regexList: [
      /\b(otp|one[-\s]?time[-\s]?password|verification[-\s]?code|security[-\s]?code|pin|cvv|password)\b/i,
      /(رمز\s*التحقق|كود\s*التفعيل|كلمة\s*المرور|الرقم\s*السري|رمز\s*الأمان|رمز\s*otp)/i,
      /\b\d{4,6}\b.*\b(send|share|read|confirm|provide|أرسل|شارك|أعطني)\b/i,
      /\b(never share this|do not share|لا تشارك)\b/i,
    ],
    score: 45,
  },

  // 2. UAE Bank Impersonation
  {
    id: 'bank_impersonation',
    category: 'bank_impersonation',
    severity: 'high',
    titleEn: 'Impersonation of UAE Banks / Central Bank',
    titleAr: 'انتحال صفة بنوك إماراتية أو المصرف المركزي',
    detailEn: 'Claims to represent the Central Bank of UAE (CBUAE), Emirates NBD, ADCB, FAB, DIB, Mashreq, or RAKBANK regarding account suspension or unauthorized transactions.',
    detailAr: 'ادعاء تمثيل مصرف الإمارات المركزي أو بنوك رئيسية مثل الإمارات دبي الوطني، أبوظبي التجاري، أو دبي الإسلامي بدعوى إيقاف الحساب أو وجود معاملة معلقة.',
    regexList: [
      /\b(central\s*bank|cbuae|emirates\s*nbd|enbd|adcb|fab|first\s*abu\s*dhabi|dubai\s*islamic\s*bank|dib|mashreq|rakbank)\b/i,
      /(المصرف\s*المركزي|مصرف\s*الإمارات\s*المركزي|الإمارات\s*دبي\s*الوطني|بنك\s*أبوظبي\s*التجاري|بنك\s*دبي\s*الإسلامي|بنك\s*المشرق|بنك\s*رأس\s*الخيمة)/i,
      /\b(bank\s*account|debit\s*card|credit\s*card)\s*(blocked|suspended|frozen|updated|verified)\b/i,
      /(تجميد\s*الحساب|إيقاف\s*البطاقة|تحديث\s*البيانات\s*المصرفية)/i,
    ],
    score: 35,
  },

  // 3. UAE Police & Government Authority Impersonation
  {
    id: 'gov_police_impersonation',
    category: 'government_authority',
    severity: 'high',
    titleEn: 'Impersonation of Police or Government Entities',
    titleAr: 'انتحال صفة الشرطة أو الجهات القضائية والحكومية',
    detailEn: 'References Dubai Police, Abu Dhabi Police, Federal Authority for Identity (ICP), Ministry of Human Resources (MOHRE), or courts claiming arrest warrants, fines, or Emirates ID expiration/blocking.',
    detailAr: 'الإشارة إلى شرطة دبي، شرطة أبوظبي، الهيئة الاتحادية للهوية (ICP)، وزارة الموارد البشرية، أو النيابة العامة بادعاء صدور مذكرة توقيف أو انتهاء بطاقة الهوية وحظر الخدمات.',
    regexList: [
      /\b(dubai\s*police|abu\s*dhabi\s*police|icp|ica|emirates\s*id|identity\s*card|mohre|ministry\s*of\s*interior|moi|court|public\s*prosecution)\b/i,
      /(شرطة\s*دبي|شرطة\s*أبوظبي|الهيئة\s*الاتحادية\s*للهوية|بطاقة\s*الهوية|وزارة\s*الموارد\s*البشرية|النيابة\s*العامة|محكمة|إيقاف\s*الهوية|تجديد\s*الهوية)/i,
      /\b(arrest|warrant|fine|deportation|legal\s*action|police\s*case)\b/i,
      /(أمر\s*قبض|غرامة\s*مالية|إجراء\s*قانوني|قضية\s*أمنية|مخالفة\s*مرورية\s*عاجلة)/i,
    ],
    score: 35,
  },

  // 4. Delivery & Customs Scam (Very frequent in UAE)
  {
    id: 'delivery_customs',
    category: 'delivery_customs',
    severity: 'high',
    titleEn: 'Fake Parcel Delivery or Customs Duty Demand',
    titleAr: 'طلب رسوم جمركية أو توصيل طرد وهمي',
    detailEn: 'Mentions package held at customs, Emirates Post, Aramex, DHL, FedEx, and demands a small fee (often 10–25 AED) via an external payment link to release the shipment.',
    detailAr: 'ادعاء احتجاز شحنة لدى الجمارك أو بريد الإمارات أو أرامكس والمطالبة بدفع مبلغ رمزي (غالباً بين 10 إلى 25 درهماً) عبر رابط إلكتروني للإفراج عنها.',
    regexList: [
      /\b(emirates\s*post|aramex|dhl|fedex|ups|package|parcel|shipment|consignment)\b/i,
      /(بريد\s*الإمارات|أرامكس|دي\s*إتش\s*إل|شحنة|طرد|شحنتك\s*معلقة|توصيل\s*الشحنة)/i,
      /\b(customs|duty|handling\s*fee|delivery\s*fee|unpaid\s*fee)\b/i,
      /(رسوم\s*جمركية|رسوم\s*التوصيل|دفع\s*الرسوم|استلام\s*الشحنة)/i,
      /\b(aed|dhs|dirhams?)\s*(\d{1,3}(\.\d{1,2})?)\b/i,
      /(\d{1,3}(\.\d{1,2})?)\s*(درهم|دراهم)/i,
    ],
    score: 30,
  },

  // 5. Job & Visa Processing Fraud
  {
    id: 'job_visa_scam',
    category: 'job_visa_fraud',
    severity: 'high',
    titleEn: 'Unrealistic Employment Offer / Visa Processing Fee',
    titleAr: 'عروض عمل غير واقعية أو رسوم استخراج تأشيرة',
    detailEn: 'Promises easy daily income (e.g. AED 500-2,000/day for liking YouTube videos or completing Telegram tasks) or requests an upfront registration/visa processing deposit.',
    detailAr: 'وعود بدخل يومي خيالي (مثل 500 إلى 2000 درهم يومياً مقابل الإعجاب بفيديوهات أو مهمات تليغرام) أو المطالبة بدفع رسوم تأشيرة أو تسجيل مسبقة.',
    regexList: [
      /\b(part[-\s]?time\s*job|work\s*from\s*home|daily\s*income|earn\s*aed|like\s*videos|youtube\s*task|telegram\s*task)\b/i,
      /(عمل\s*من\s*المنزل|وظيفة\s*عن\s*بعد|دخل\s*يومي|أرباح\s*يومية|مهمات\s*تليغرام|مشاهدة\s*فيديوهات)/i,
      /\b(visa\s*fee|processing\s*fee|security\s*deposit|registration\s*fee|western\s*union)\b/i,
      /(رسوم\s*التأشيرة|رسوم\s*التوظيف|عقد\s*عمل\s*فوري|إيداع\s*مسبق)/i,
    ],
    score: 30,
  },

  // 6. Investment & Cryptocurrency Schemes
  {
    id: 'investment_crypto',
    category: 'investment_crypto',
    severity: 'high',
    titleEn: 'Guaranteed Returns / Unlicensed Crypto Trading Scheme',
    titleAr: 'وعود أرباح استثمارية خيالية أو تداول عملات مشبوه',
    detailEn: 'Guarantees high fixed returns (e.g. 30%-50% weekly), automated trading bots, artificial intelligence forex platforms, or fake government investment funds.',
    detailAr: 'ضمان عوائد استثمارية خيالية وثابتة (مثل 30% أسبوعياً)، أو روبوتات تداول آلي، أو منصات فوركس وعملات رقمية تدعي رعاية جهات حكومية رسمية.',
    regexList: [
      /\b(guaranteed\s*return|guaranteed\s*profit|risk[-\s]?free|crypto|bitcoin|trading\s*bot|forex|invest\s*aed)\b/i,
      /(أرباح\s*مضمونة|عائد\s*ثابت|بدون\s*مخاطر|تداول\s*العملات|عملات\s*رقمية|بيتكوين|استثمار\s*بالدرهم)/i,
      /\b(dewa\s*investment|emirates\s*oil|trading\s*platform)\b/i,
      /(منصة\s*تداول|مضاعفة\s*الأموال|أرباح\s*خيالية)/i,
    ],
    score: 30,
  },

  // 7. Extreme Urgency & Threats
  {
    id: 'urgency_threat',
    category: 'urgency_threat',
    severity: 'medium',
    titleEn: 'Artificial Urgency & Threat of Disconnection',
    titleAr: 'خلق حالة استعجال مصطنعة والتهديد بإيقاف الخدمات',
    detailEn: 'Uses pressure tactics like "within 2 hours", "immediate action required", or "failure to respond will result in service suspension".',
    detailAr: 'استخدام أسلوب الضغط النفسي والاستعجال مثل "خلال ساعتين"، "إجراء عاجل ومطلوب"، أو "سيتم وقف خدماتك نهائياً في حال عدم الاستجابة".',
    regexList: [
      /\b(immediately|urgent|within\s*\d+\s*(hours?|minutes?)|account\s*closure|terminate|suspended\s*today)\b/i,
      /(عاجل|فوراً|خلال\s*\d+\s*(ساعة|ساعات|دقيقة)|إغلاق\s*الحساب|إيقاف\s*الخدمة|تنبيه\s*نهائي)/i,
    ],
    score: 20,
  },

  // 8. Suspicious Links & Shorteners
  {
    id: 'suspicious_link',
    category: 'phishing_credentials',
    severity: 'high',
    titleEn: 'Suspicious / Mismatched Payment Link',
    titleAr: 'رابط دفع أو تحقق إلكتروني مشبوه أو مقلد',
    detailEn: 'Contains shortened URLs or non-official domain extensions (e.g., .xyz, .top, .vip, .live, .link) or mimics official portals without using official .ae / .gov.ae domains.',
    detailAr: 'يتضمن روابط مختصرة أو نطاقات مشبوهة (مثل .xyz، .top، .vip) أو محاكاة لمواقع رسمية دون استخدام النطاقات الإماراتية الحكومية المعتمدة (.ae / .gov.ae).',
    regexList: [
      /https?:\/\/[^\s]+(\.xyz|\.top|\.live|\.vip|\.info|\.cc|\.tk|\.cf|\.work|\.link|\.site)/i,
      /https?:\/\/(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|rb\.gy)/i,
      /https?:\/\/[^\s]*(emirates|post|police|bank|central|login|verify)[^\s]*\.(?!gov\.ae|ae\b)[a-z0-9]+/i,
      /(اضغط\s*على\s*الرابط|انقر\s*هنا|ادخل\s*على\s*الرابط|link|click\s*here)/i,
    ],
    score: 30,
  },
];

// Preloaded scenarios for realistic demonstration
export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'preset_emirates_post',
    title: 'Emirates Post 12.50 AED customs fee SMS',
    category: 'delivery_customs',
    categoryLabel: 'Package Delivery & Customs',
    text: 'Emirates Post: Your parcel #AE-948194 is held at the sorting facility due to unpaid customs clearance fee of 12.50 AED. Update your address and pay immediately at: http://emiratespost-secure-pay.xyz/track to avoid return.',
    expectedRisk: 'high',
    sourceType: 'sms',
  },
  {
    id: 'preset_central_bank_call',
    title: 'Central Bank / Police phone call regarding account freeze',
    category: 'bank_impersonation',
    categoryLabel: 'Bank & Authority Impersonation',
    text: 'A person called from an unknown mobile number claiming to be from the Central Bank of UAE and Dubai Police fraud department. They stated my bank account has suspicious money laundering activity and asked me to confirm my Emirates ID and read out the 6-digit OTP I just received to cancel the transaction.',
    expectedRisk: 'high',
    sourceType: 'call',
  },
  {
    id: 'preset_telegram_job',
    title: 'WhatsApp part-time job offer (1,500 AED / day)',
    category: 'job_visa_fraud',
    categoryLabel: 'Part-Time Task Scam',
    text: 'Hello dear! We have VIP online part-time jobs in UAE. Earn 800 - 2,000 AED daily simply by liking Google Maps business profiles and subscribing to YouTube channels. Contact our Telegram recruiter @uae_career_task. A small 150 AED refundable registration deposit is required.',
    expectedRisk: 'high',
    sourceType: 'whatsapp',
  },
  {
    id: 'preset_crypto_royalty',
    title: 'Guaranteed 40% weekly return UAE trading fund',
    category: 'investment_crypto',
    categoryLabel: 'Crypto & Forex Fraud',
    text: 'Exclusive announcement: Start investing with just 1,000 AED into our automated AI energy & crypto trading bot approved by Dubai smart initiatives. Guaranteed 40% weekly returns credited directly to your bank account with zero risk. Register now before slots fill up.',
    expectedRisk: 'high',
    sourceType: 'email',
  },
  {
    id: 'preset_legitimate_delivery',
    title: 'Standard courier delivery notification (Low suspicion)',
    category: 'safe_likely_legitimate',
    categoryLabel: 'Standard Notice (Informational)',
    text: 'Your order #82719 has been dispatched with our courier driver and is expected to arrive today between 2:00 PM and 5:00 PM. No payment is required upon delivery. Have a great day.',
    expectedRisk: 'low',
    sourceType: 'sms',
  },
];

export function assessScam(input: string, lang: Language = 'en'): AssessmentResult {
  const cleaned = input.trim();
  const matchedRules: RuleDefinition[] = [];
  let totalScore = 0;

  for (const rule of RULES) {
    const isMatched = rule.regexList.some((regex) => regex.test(cleaned));
    if (isMatched) {
      matchedRules.push(rule);
      totalScore += rule.score;
    }
  }

  // Determine Category
  let category: ScamCategory = 'safe_likely_legitimate';
  if (matchedRules.length > 0) {
    // Sort matched rules by score descending and take highest category
    const topRule = [...matchedRules].sort((a, b) => b.score - a.score)[0];
    if (topRule) category = topRule.category;
  }

  // Determine Risk Level
  let riskLevel: RiskLevel = 'low';
  if (totalScore >= 45 || matchedRules.some((r) => r.id === 'otp_request')) {
    riskLevel = 'high';
  } else if (totalScore >= 20 || matchedRules.length >= 1) {
    riskLevel = 'medium';
  } else {
    riskLevel = 'low';
  }

  // Cap score at 100
  const normalizedScore = Math.min(100, Math.max(5, totalScore));

  // Build detected indicators
  const detectedIndicators: DetectedIndicator[] = matchedRules.map((rule) => ({
    id: rule.id,
    severity: rule.severity,
    title: lang === 'ar' ? rule.titleAr : rule.titleEn,
    detail: lang === 'ar' ? rule.detailAr : rule.detailEn,
  }));

  // Contextual explanations
  const whyItMatters = getWhyItMatters(category, riskLevel, lang);
  const safeNextSteps = getSafeNextSteps(category, riskLevel, lang);
  const additionalInfoNeeded = getAdditionalInfoNeeded(cleaned, lang);
  const uaeContextNote = getUaeContextNote(category, lang);

  const categoryLabelsEn: Record<ScamCategory, string> = {
    bank_impersonation: 'Bank & Financial Institution Impersonation',
    government_authority: 'Police & Government Authority Impersonation',
    delivery_customs: 'Package Delivery & Customs Duty Scam',
    job_visa_fraud: 'Fake Job Offer & Task Fraud',
    investment_crypto: 'High-Yield Investment & Crypto Fraud',
    phishing_credentials: 'Credential Harvest & OTP Phishing',
    urgency_threat: 'Urgent Threat & Extortion Attempt',
    safe_likely_legitimate: 'Standard Notification (Few Threat Indicators)',
  };

  const categoryLabelsAr: Record<ScamCategory, string> = {
    bank_impersonation: 'انتحال صفة بنك أو مؤسسة مالية',
    government_authority: 'انتحال صفة الشرطة أو جهة حكومية',
    delivery_customs: 'احتيال توصيل الطرود والرسوم الجمركية',
    job_visa_fraud: 'عروض العمل والمهمات الوهمية',
    investment_crypto: 'مخططات الاستثمار والعملات المشبوهة',
    phishing_credentials: 'تصيد وسرقة بيانات ورموز التحقق',
    urgency_threat: 'رسائل التهديد والاستعجال المصطنع',
    safe_likely_legitimate: 'إشعار اعتيادي (مؤشرات تهديد منخفضة)',
  };

  const disclaimer =
    lang === 'ar'
      ? 'تنبيه: هذا التقييم يعتمد على محرك قواعد محلية محددة ترصد أنماط الاحتيال الشائعة في دولة الإمارات، ولا يمكن اعتباره تأكيداً أو دليلاً قانونياً قاطعاً على الصحة أو الاحتيال. تحقق دائماً عبر القنوات الرسمية.'
      : 'Notice: This rule-based assessment evaluates common cyber-threat signatures in the UAE. It cannot guarantee authenticity or serve as official legal evidence. Always verify with official UAE authorities.';

  return {
    id: `assessment_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: Date.now(),
    inputType: 'text',
    rawInput: input,
    category,
    categoryLabel: lang === 'ar' ? categoryLabelsAr[category] : categoryLabelsEn[category],
    riskLevel,
    riskScore: normalizedScore,
    detectedIndicators,
    whyItMatters,
    safeNextSteps,
    additionalInfoNeeded,
    uaeContextNote,
    engineVersion: 'v1.0-deterministic-local',
    isAiGenerated: false,
    disclaimer,
  };
}

function getWhyItMatters(category: ScamCategory, risk: RiskLevel, lang: Language): string {
  if (lang === 'ar') {
    switch (category) {
      case 'bank_impersonation':
      case 'phishing_credentials':
        return 'المحتالون يستغلون الخوف من تجميد الحسابات البنكية للحصول على رمز التحقق لمرة واحدة (OTP) أو أرقام البطاقات. بمجرد تزويدهم بالرمز، يمكنهم إجراء تحويلات مالية فورية أو ربط بطاقتك بمحافظ رقمية مجهولة.';
      case 'government_authority':
        return 'الجهات الأمنية والحكومية في الإمارات (مثل شرطة دبي، شرطة أبوظبي، والهيئة الاتحادية للهوية والجنسية) لا تتصل أبداً لطلب تحويل أموال أو طلب رمز OTP لتسوية قضايا أو غرامات عبر الهاتف.';
      case 'delivery_customs':
        return 'رسائل الطرود المزيفة تستدرج الضحايا بمبالغ صغيرة جداً (12 أو 15 درهماً) لدفعهم لإدخال بيانات بطاقاتهم الائتمانية في صفحات دفع وهمية، مما يتيح للمحتالين سحب مبالغ كبيرة لاحقاً.';
      case 'job_visa_fraud':
        return 'عروض العمل السهلة بمقابل مادي مرتفع تهدف إما لاستدراجك لدفع مبالغ تسجيل وهمية أو توريط حسابك البنكي في تحويلات مالية مشبوهة وعمليات غسيل أموال.';
      case 'investment_crypto':
        return 'منصات الاستثمار غير المرخصة في دولة الإمارات تستخدم أسماء جهات حكومية وصور شخصيات عامة للإيقاع بالضحايا، ولا يمكن استرجاع الأموال المحولة لتلك المنصات خارج الدولة.';
      default:
        return risk === 'low'
          ? 'لم تظهر في هذه الرسالة الكلمات أو الأنماط المعتادة للاحتيال الإلكتروني الشائع في الإمارات، ومع ذلك يُنصح دائماً بعدم فتح أي روابط غير مألوفة.'
          : 'وجود صيغ الاستعجال والضغط النفسي غالباً ما يكون مؤشراً لمحاولة منع الضحية من التفكير المنطقي أو التحقق من صحة الادعاء.';
    }
  } else {
    switch (category) {
      case 'bank_impersonation':
      case 'phishing_credentials':
        return 'Scammers exploit fear of blocked accounts to trick victims into revealing One-Time Passwords (OTPs) or CVVs. Sharing an OTP allows unauthorized fund transfers or registration on digital wallet apps immediately.';
      case 'government_authority':
        return 'UAE law enforcement and government entities (Dubai Police, Abu Dhabi Police, ICP) never call residents demanding immediate cash transfers or OTPs to settle legal cases or prevent arrest.';
      case 'delivery_customs':
        return 'Fake courier alerts use tiny fee demands (10–25 AED) as bait. Entering your card details on the fake tracking portal allows scammers to capture your card number and initiate large fraudulent debits.';
      case 'job_visa_fraud':
        return 'Too-good-to-be-true daily earnings for simple tasks (liking videos) are engineered advance-fee scams designed to extract deposits or use your bank account as a mule for illegal proceeds.';
      case 'investment_crypto':
        return 'Unregulated platforms promising guaranteed high returns often spoof UAE sovereign brands or public figures. Once funds are deposited into offshore crypto wallets, recovery is extremely difficult.';
      default:
        return risk === 'low'
          ? 'This text does not exhibit the typical aggressive scam signatures common in UAE incidents. However, standard caution remains advised when dealing with unverified senders.'
          : 'High-pressure deadlines are engineered by cybercriminals to cause panic so victims act before verifying with official institutions.';
    }
  }
}

function getSafeNextSteps(category: ScamCategory, risk: RiskLevel, lang: Language): string[] {
  if (lang === 'ar') {
    if (risk === 'high' || risk === 'medium') {
      return [
        'لا تشارك أي رمز تحقق (OTP) أو كلمة مرور أو رقم سري مع أي متصل أو مرسل نهائياً.',
        'أغلق المكالمة فوراً ولا تضغط على أي رابط وارد في الرسالة النصية.',
        'إذا كانت الرسالة تخص بنكاً، اتصل بالرقم المطبوع خلف بطاقتك المصرفية الرسمية للتأكد.',
        'إذا كانت الرسالة تخص شحنة (بريد الإمارات/أرامكس)، ادخل إلى الموقع الرسمي للشركة مباشرة واكتب رقم التتبع هناك.',
        'في حال قمت بمشاركة أي بيانات مصرفية، اتصل ببنكك فوراً لتجميد البطاقات والحساب.',
        'أبلغ عن الواقعة عبر منصة الجرائم الإلكترونية بشرطة دبي (ecrime.ae) أو خدمة أمان بشرطة أبوظبي (8002626).',
      ];
    } else {
      return [
        'تحقق من هوية المرسل الحقيقية دون النقر على أي روابط غير معروفة.',
        'استخدم التطبيقات الرسمية للخدمات المذكورة في الرسالة بدلاً من اتباع روابط SMS.',
        'احفظ رقم المرسل وتحقق مما إذا كان اسماً مسجلاً رسمياً عبر مزودي الاتصالات في الدولة.',
      ];
    }
  } else {
    if (risk === 'high' || risk === 'medium') {
      return [
        'NEVER share any OTP, PIN, password, or Emirates ID verification code with anyone.',
        'Hang up the phone immediately and do not click on any web links inside the message.',
        'If the message mentions your bank, verify directly by calling the phone number on the back of your debit/credit card.',
        'For delivery notices (Emirates Post, Aramex), visit the official website directly and enter the tracking number manually.',
        'If you already entered banking credentials, contact your bank immediately to freeze your cards and accounts.',
        'Report the incident through Dubai Police eCrime (www.ecrime.ae) or Abu Dhabi Police Aman Service (8002626).',
      ];
    } else {
      return [
        'Verify the authentic sender address before interacting.',
        'Access services via their official mobile apps or verified .ae/.gov.ae websites rather than SMS links.',
        'Always ensure delivery services do not ask for unexpected card details on delivery of pre-paid orders.',
      ];
    }
  }
}

function getAdditionalInfoNeeded(input: string, lang: Language): string[] {
  const needsUrl = !/https?:\/\/[^\s]+/i.test(input);
  const needsSender = !/(number|sender|from|من|الرقم|المرسل)/i.test(input);

  if (lang === 'ar') {
    const list: string[] = [];
    if (needsSender) {
      list.push('رقم هاتف المتصل أو اسم المرسل المكتوب في أعلى الرسالة (مثل معرف SMS أو رقم هاتف دولي/محلي).');
    }
    if (needsUrl) {
      list.push('الرابط الإلكتروني الكامل الموجود في الرسالة للتحقق من نطاق الموقع (Domain).');
    }
    list.push('هل تم خصم أي مبالغ مالية أو إدخال رمز التحقق (OTP) في أي صفحة حتى الآن؟');
    list.push('هل تملك بالفعل حساباً لدى الجهة المذكورة أو تنتظر شحنة فعلية برقم التتبع هذا؟');
    return list;
  } else {
    const list: string[] = [];
    if (needsSender) {
      list.push('Sender ID or caller phone number (e.g., local mobile 05x, international country code, or alpha SMS header).');
    }
    if (needsUrl) {
      list.push('The exact website URL provided in the message to check for domain spoofing.');
    }
    list.push('Whether any payment was made or OTP was entered on an external page.');
    list.push('Whether you actually have an active account or pending delivery with the entity mentioned.');
    return list;
  }
}

function getUaeContextNote(category: ScamCategory, lang: Language): string {
  if (lang === 'ar') {
    switch (category) {
      case 'bank_impersonation':
      case 'phishing_credentials':
        return 'إرشادات مصرف الإمارات المركزي الصارمة تنص على أن البنوك لا تطلب أبداً تحديث الهوية أو رفع الحظر عبر مكالمات هاتفية عادية أو روابط واتساب.';
      case 'government_authority':
        return 'شرطة دبي وشرطة أبوظبي تتيحان الاستعلام عن القضايا والمخالفات حصرياً عبر التطبيقات الذكية الموثقة بالهوية الرقمية (UAE PASS).';
      case 'delivery_customs':
        return 'بريد الإمارات (Emirates Post) يرسل إشعارات التتبع من خلال قنوات رسمية معتمدة برمز موثق، وتتم المدفوعات عبر بوابته الرسمية فقط.';
      default:
        return 'قانون مكافحة الشائعات والجرائم الإلكترونية الاتحادي في دولة الإمارات يجرم كافة أشكال الاحتيال الإلكتروني وانتحال الشخصية بعقوبات مشددة.';
    }
  } else {
    switch (category) {
      case 'bank_impersonation':
      case 'phishing_credentials':
        return 'Central Bank of UAE regulations strictly prohibit banks from requesting customer credential updates or OTP verification via unsolicited calls or direct SMS links.';
      case 'government_authority':
        return 'Official UAE government notifications and traffic/police inquiries are managed securely via UAE PASS and official apps (Dubai Police, TAMM, MOI).';
      case 'delivery_customs':
        return 'Official Emirates Post tracking messages originate from verified shortcodes, and all official payments can be checked via their official app or verified .ae portal.';
      default:
        return 'UAE Federal Decree-Law on Combating Cybercrimes strictly penalizes electronic fraud, impersonation of official bodies, and credential theft with severe penalties.';
    }
  }
}
