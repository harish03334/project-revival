import { KnowledgeArticle } from '../types';

export interface VerifiedOfficialChannel {
  id: string;
  entityEn: string;
  entityAr: string;
  purposeEn: string;
  purposeAr: string;
  contact: string;
  portal: string;
  verificationStatus: 'verified_official';
}

export const VERIFIED_UAE_CHANNELS: VerifiedOfficialChannel[] = [
  {
    id: 'dubai_police_ecrime',
    entityEn: 'Dubai Police eCrime Department',
    entityAr: 'منصة الجرائم الإلكترونية (شرطة دبي)',
    purposeEn: 'Reporting electronic fraud, phishing, blackmail, and online identity theft.',
    purposeAr: 'الإبلاغ عن قضايا الاحتيال الإلكتروني، التصيد، الابتزاز، وانتحال الهوية.',
    contact: '901 (Non-emergency) / 999 (Urgent Police Call)',
    portal: 'https://www.ecrime.ae',
    verificationStatus: 'verified_official',
  },
  {
    id: 'ad_police_aman',
    entityEn: 'Abu Dhabi Police (Aman Service)',
    entityAr: 'خدمة أمان (شرطة أبوظبي)',
    purposeEn: 'Confidential reporting channel for security threats, suspicious callers, and fraud.',
    purposeAr: 'قناة أمنية سرية للإبلاغ عن المكالمات المشبوهة، والجرائم المالية، والاحتيال.',
    contact: '800 2626 (Toll-Free Aman)',
    portal: 'https://www.adpolice.gov.ae',
    verificationStatus: 'verified_official',
  },
  {
    id: 'cbuae_consumer',
    entityEn: 'Central Bank of the UAE (CBUAE) Consumer Protection',
    entityAr: 'حماية المستهلك - مصرف الإمارات المركزي',
    purposeEn: 'Reporting unauthorized banking deductions and bank impersonation scams.',
    purposeAr: 'تقديم الشكاوى بخصوص المعاملات البنكية غير المصرح بها وانتحال صفة البنوك.',
    contact: '800-CBUAE (800-22823)',
    portal: 'https://www.cbuae.gov.ae',
    verificationStatus: 'verified_official',
  },
  {
    id: 'tdra_uae',
    entityEn: 'Telecommunications & Digital Gov Regulatory Authority (TDRA)',
    entityAr: 'هيئة تنظيم الاتصالات والحكومة الرقمية (TDRA)',
    purposeEn: 'Reporting spam SMS, fraudulent shortcodes, and malicious UAE websites.',
    purposeAr: 'الإبلاغ عن الرسائل النصية الاحتيالية، الأرقام المزعجة، والمواقع المحجوبة.',
    contact: '800 12',
    portal: 'https://tdra.gov.ae',
    verificationStatus: 'verified_official',
  },
  {
    id: 'icp_emirates_id',
    entityEn: 'Federal Authority for Identity, Citizenship, Customs & Port Security (ICP)',
    entityAr: 'الهيئة الاتحادية للهوية والجنسية والجمارك وأمن المنافذ',
    purposeEn: 'Verifying Emirates ID status and reporting identity document spoofing.',
    purposeAr: 'التحقق من صحة بطاقة الهوية الإماراتية والإبلاغ عن انتحال صفة موظفي الهوية.',
    contact: '600 522222',
    portal: 'https://icp.gov.ae',
    verificationStatus: 'verified_official',
  },
  {
    id: 'emirates_post_official',
    entityEn: 'Emirates Post Official Customer Support',
    entityAr: 'خدمة عملاء بريد الإمارات الرسمية',
    purposeEn: 'Legitimate parcel tracking, verification of genuine customs clearance notices.',
    purposeAr: 'تتبع الطرود الحقيقية والتحقق من صحة إشعارات التخليص الجمركي.',
    contact: '600 599999',
    portal: 'https://www.emiratespost.ae',
    verificationStatus: 'verified_official',
  },
];

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'kb_bank_impersonation',
    category: 'bank_impersonation',
    title: 'Bank & Financial Impersonation Scams',
    summary: 'Fraudsters pose as representatives of Emirates NBD, ADCB, FAB, or the Central Bank of the UAE claiming your account is suspended or under an anti-money laundering investigation.',
    redFlags: [
      'Caller demands that you read out the 6-digit OTP sent to your phone.',
      'Claims your debit/credit card or bank account will be blocked within 1–2 hours unless verified.',
      'Caller asks for your online banking username, password, or the 3-digit CVV on your card.',
      'Incoming call originates from a private mobile number (050/054/055/058) rather than an official bank contact center.',
    ],
    commonTactics: [
      'Spoofing caller ID to mimic legitimate bank phone numbers.',
      'Creating a sense of emergency by stating a large unauthorized wire transfer is currently taking place.',
      'Offering to "cancel" the fraudulent transaction if you immediately provide the SMS verification code.',
    ],
    safePractices: [
      'Remember: No UAE bank will EVER ask for your OTP, PIN, or password over the telephone or chat.',
      'Immediately hang up and call the customer service number printed on the back of your bank card.',
      'Check account status by logging into your official bank mobile application directly.',
      'If you shared an OTP, instantly freeze your cards inside your banking app.',
    ],
    uaeSpecificNote: 'Under Central Bank of UAE consumer protection rules, sharing your OTP with a third party often invalidates chargeback liability claims. Protect your OTP as you would physical cash.',
    verifiedOfficialContact: 'Central Bank of UAE: 800-CBUAE (800-22823) | Dubai Police: 901',
  },
  {
    id: 'kb_delivery_customs',
    category: 'delivery_customs',
    title: 'Emirates Post & Courier Customs Scams',
    summary: 'Phishing SMS messages and emails claiming a package or consignment is held due to unpaid customs clearance, handling fees, or missing address information.',
    redFlags: [
      'Demand for small payments (e.g. 10.50 AED, 12 AED, or 15 AED) via an unfamiliar link.',
      'Sender shortcode is unknown or a foreign international country code number.',
      'The payment link domain does not end in official ".ae" or ".emiratespost.ae" (e.g. .xyz, .top, .live).',
      'You are asked to re-enter your full name, Emirates ID, and credit card credentials on an unverified web page.',
    ],
    commonTactics: [
      'Mass SMS blasts sent during peak online shopping periods (e.g. Ramadan, White Friday, New Year).',
      'The phishing portal mimics the exact branding, colors, and logos of Emirates Post or Aramex.',
      'Once card details are submitted, scammers use them to register Apple Pay / Google Pay wallets or charge larger sums.',
    ],
    safePractices: [
      'Never click links in SMS messages regarding package delivery.',
      'Download the official Emirates Post or Aramex app and enter the tracking number directly.',
      'Official Emirates Post notifications in the UAE come from verified alpha-sender headers.',
    ],
    uaeSpecificNote: 'Emirates Post will never prompt you to pay customs fees on arbitrary third-party domains. Official transactions occur within secure .ae domains or at local post office branches.',
    verifiedOfficialContact: 'Emirates Post Support: 600 599999 | www.emiratespost.ae',
  },
  {
    id: 'kb_government_authority',
    category: 'government_authority',
    title: 'Police & Government Authority Impersonation',
    summary: 'Criminals impersonate Dubai Police, Abu Dhabi Police, or the Federal Authority for Identity (ICP) alleging arrest warrants, traffic summons, or expired Emirates ID records.',
    redFlags: [
      'Demanding immediate fund transfers or crypto payments to clear a criminal case or cancel an arrest warrant.',
      'Threatening immediate deportation, travel ban, or imprisonment if you do not comply on the call.',
      'Requesting you to transfer money to a "safe government holding account".',
      'Refusing to let you hang up or consult a legal advisor.',
    ],
    commonTactics: [
      'Using aggressive, authoritative tones and military or legal terminology.',
      'Sending fabricated PDF letters with forged police emblems or digital stamps over WhatsApp.',
      'Claiming your phone SIM card or Emirates ID was found at a crime scene.',
    ],
    safePractices: [
      'UAE police and judicial authorities do not accept payment via personal bank transfers or cryptocurrency.',
      'All genuine police inquiries, fines, and travel ban statuses can be checked securely on the Dubai Police app, TAMM (Abu Dhabi), or MOI app via UAE PASS.',
      'Terminate the call immediately and contact Dubai Police at 901 or Abu Dhabi Police Aman at 8002626.',
    ],
    uaeSpecificNote: 'UAE PASS is the sole authorized national digital identity platform. Government entities never require third-party manual wire transfers to resolve legal investigations.',
    verifiedOfficialContact: 'Dubai Police: 901 | Abu Dhabi Police Aman: 800 2626',
  },
  {
    id: 'kb_job_visa_fraud',
    category: 'job_visa_fraud',
    title: 'Fake Job Offers & Task-Based Recruitment Scams',
    summary: 'Deceptive part-time job solicitations promising high daily salaries (500–2,000 AED) for trivial tasks, or fraudulent recruitment agencies charging upfront visa processing fees.',
    redFlags: [
      'Unsolicited WhatsApp or Telegram message from an unknown recruiter offering high pay for liking videos or rating products.',
      'Requirement to pay a "refundable registration deposit" or "equipment insurance fee" before receiving tasks.',
      'No formal interview, no official UAE trade license, or communication restricted strictly to Telegram.',
      'Job offer letters issued without an official Ministry of Human Resources & Emiratisation (MOHRE) offer quota.',
    ],
    commonTactics: [
      'Initial task payout: Scammers pay 50–100 AED for the first simple task to build trust, then demand thousands of dirhams for "VIP task tiers".',
      'Using the victim bank account to receive stolen funds from other scam victims, turning the victim into an unwitting money mule.',
    ],
    safePractices: [
      'Under UAE Labor Law, charging candidates recruitment or visa processing fees is strictly illegal. The hiring employer is legally required to cover all visa costs.',
      'Verify job offers on the official MOHRE portal (www.mohre.gov.ae) using the application or contract number.',
      'Never send personal bank statements, passport copies, or Emirates ID to unverified recruiters on Telegram.',
    ],
    uaeSpecificNote: 'Article 60 of UAE Federal Decree-Law No. 33 of 2021 forbids charging workers any recruitment expenses. Any agency demanding visa fees is operating in direct violation of UAE law.',
    verifiedOfficialContact: 'Ministry of Human Resources (MOHRE): 600 590000 | mohre.gov.ae',
  },
  {
    id: 'kb_investment_crypto',
    category: 'investment_crypto',
    title: 'High-Yield Investment & Cryptocurrency Schemes',
    summary: 'Unlicensed investment schemes promising guaranteed daily or weekly profits, exploiting deepfakes or fake news articles of UAE leaders and prominent business figures.',
    redFlags: [
      'Promises of guaranteed returns (e.g. 30% weekly) with "zero risk".',
      'Claims of exclusive AI trading algorithms endorsed by UAE sovereign energy funds (e.g. ADNOC, DEWA).',
      'Pressure to invest immediately before the "exclusive quota" is closed.',
      'Inability to withdraw profits without paying additional "tax fees" or "liquidity release deposits".',
    ],
    commonTactics: [
      'Faked websites mimicking Gulf News, Khaleej Times, or Bloomberg with fabricated celebrity interviews.',
      'A fake account dashboard showing inflated, fictitious balance increases to entice larger deposits.',
      'Offshore account transfers or unregulated cryptocurrency wallet deposits that cannot be traced.',
    ],
    safePractices: [
      'Verify that any financial brokerage or investment firm is licensed by the Securities and Commodities Authority (SCA), DFSA (DIFC), or FSRA (ADGM).',
      'Never deposit money into personal accounts or offshore crypto addresses for investment purposes.',
      'Remember that legitimate financial markets always involve risk; guaranteed returns are a hallmark of fraud.',
    ],
    uaeSpecificNote: 'Check the Securities and Commodities Authority (SCA) investor alerts and register of licensed companies at sca.gov.ae before allocating funds.',
    verifiedOfficialContact: 'Securities and Commodities Authority (SCA): 800-722 | sca.gov.ae',
  },
  {
    id: 'kb_digital_payment_fraud',
    category: 'phishing_credentials',
    title: 'Digital Payment Fraud & QR Code Skimming',
    summary: 'Tampered QR codes in public venues, malicious payment gateway popups, or tap-to-pay interception techniques designed to divert funds or clone digital wallet authorizations.',
    redFlags: [
      'Physical QR codes pasted over existing legitimate vendor QR codes at parking meters or restaurant tables.',
      'Payment links redirecting to unsecured HTTP pages or domain names that do not match the merchant.',
      'Prompts asking you to authorize an Apple Pay or Google Pay card addition that you did not initiate.',
    ],
    commonTactics: [
      'Overlaying sticker QR codes at high-traffic public payment kiosks.',
      'Sending fake invoices with embedded QR codes that lead to credential phishing pages.',
    ],
    safePractices: [
      'Always inspect physical QR codes to ensure they are not stickers placed over authentic signage.',
      'Check the merchant name and amount displayed on your digital wallet confirmation prompt before approving with Face ID or fingerprint.',
      'Set transactional notification limits and card lock controls in your bank app.',
    ],
    uaeSpecificNote: 'The Central Bank of UAE enforces strict multi-factor authentication (MFA) protocols. Never confirm biometric wallet additions prompted from unknown sessions.',
    verifiedOfficialContact: 'Central Bank Consumer Protection: 800-22823',
  },
];
