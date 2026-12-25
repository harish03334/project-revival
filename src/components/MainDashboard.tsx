import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Keyboard,
  Shield,
  ShieldCheck,
  BookOpen,
  FileText,
  Clock,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  RotateCcw,
  Loader2,
  Zap,
  QrCode,
  ImageUp,
  User,
  Building2,
} from 'lucide-react';
import { Language, NavigationTab } from '../types';
import { translations } from '../localization/translations';
import { RecognitionStatus, speechService } from '../services/speechService';
import {
  ScanRecord,
  currentRiskScore,
  currentRiskStatus,
  riskLevelLabel,
  relativeTime,
  runScan,
  type ScanChannel,
} from '../services/scanService';
import {
  UaeGeometricPattern,
  DubaiSkylineIllustration,
  UaeWavingFlag,
} from './common/UaeVisuals';
import { VerdictCard } from './VerdictCard';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { readImageForScan } from '@/services/imageScanService';

export type ShieldMode = 'individual' | 'business';

interface DemoScam {
  label: string;
  labelAr: string;
  text: string;
}

// One-click demo messages for judges, by shield mode
const DEMO_SCAMS: Record<ShieldMode, DemoScam[]> = {
  individual: [
    {
      label: 'Fake Emirates Post Fee',
      labelAr: 'رسوم بريد الإمارات المزيفة',
      text: 'Emirates Post: Pay AED 14.50 customs fee at emiratespost-uae-verify.com',
    },
    {
      label: 'Fake UAE Pass Alert',
      labelAr: 'تنبيه UAE PASS المزيف',
      text: 'UAE PASS: Your digital ID will be suspended in 2 hours. Verify biometrics now at uaepass-kyc-update.net',
    },
    {
      label: 'Fake Dubai Police Fine',
      labelAr: 'غرامة شرطة دبي المزيفة',
      text: 'Dubai Police: You have an unpaid AED 500 traffic fine. Pay immediately at dubai-police-fines-verify.com to avoid arrest.',
    },
    {
      label: 'Simulate Phone Call (Phase 2 Call Guardian)',
      labelAr: 'محاكاة مكالمة هاتفية (حارس المكالمات - المرحلة 2)',
      text: 'Phone call transcript: "This is Dubai Police calling. Your Emirates ID is linked to a money laundering case. Stay on the line and read me the OTP sent to your phone to verify your identity, or you will be arrested today."',
    },
    {
      label: 'Safe Bank Notification',
      labelAr: 'إشعار بنكي آمن',
      text: 'Your monthly bank statement is ready. View it in your bank’s official mobile app. This is an informational notification; no reply or action is required.',
    },
  ],
  business: [
    {
      label: 'Fake DED Trade License Renewal',
      labelAr: 'تجديد الرخصة التجارية المزيف',
      text: 'DED Dubai: Your trade license expires today. Renew now and pay AED 2,150 at ded-license-renew-uae.com to avoid an AED 10,000 fine and business closure.',
    },
    {
      label: 'Fake FTA VAT Penalty Link',
      labelAr: 'رابط غرامة ضريبة القيمة المضافة المزيف',
      text: 'FTA: Your company has an unpaid VAT penalty of AED 4,870. Settle within 24 hours at fta-vat-penalty-pay.net or your tax registration will be suspended.',
    },
    {
      label: 'Supplier IBAN Change Fraud (BEC)',
      labelAr: 'احتيال تغيير آيبان المورّد',
      text: 'Dear Accounts team, please note our bank details have changed. Send the pending invoice payment of AED 86,400 to our new IBAN AE07 0331 2345 6789 0123 456 today. Do not call to confirm, I am in meetings all day. Regards, Supplier Finance Manager',
    },
  ],
};

const SHIELD_MODES: Array<{ mode: ShieldMode; label: string; labelAr: string; icon: React.ReactNode }> = [
  { mode: 'individual', label: 'Individual / Tourist Shield', labelAr: 'درع الأفراد والسياح', icon: <User className="w-3.5 h-3.5" /> },
  { mode: 'business', label: 'UAE SME & Business Shield', labelAr: 'درع الشركات الصغيرة والأعمال', icon: <Building2 className="w-3.5 h-3.5" /> },
];

interface MainDashboardProps {
  language: Language;
  scans: ScanRecord[];
  recentSessionScans: ScanRecord[];
  onScanCompleted: (scan: ScanRecord) => void;
  setCurrentTab: (tab: NavigationTab) => void;
  onOpenSource: (source: string) => void;
  onClearHistory: () => void;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({
  language,
  scans,
  recentSessionScans,
  onScanCompleted,
  setCurrentTab,
  onOpenSource,
  onClearHistory,
}) => {
  const t = translations[language];

  // Voice & Input States
  const [recognitionStatus, setRecognitionStatus] = useState<RecognitionStatus>('idle');
  const [transcript, setTranscript] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const scanInFlight = useRef(false);
  const [shieldMode, setShieldMode] = useState<ShieldMode>('individual');
  // Screenshot / QR scanner
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isReadingImage, setIsReadingImage] = useState(false);
  const imageInFlight = useRef(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const busy = isAnalyzing || isReadingImage;
  const [activeScan, setActiveScan] = useState<ScanRecord | null>(null);
  // The scan that just came back, so only a new verdict is read aloud by itself
  const [freshScanId, setFreshScanId] = useState<string | null>(null);
  const verdictRef = useRef<HTMLDivElement>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  // Check Web Speech support
  // Checked after load: the server cannot know what the browser supports
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  useEffect(() => {
    setIsSpeechSupported(speechService.isRecognitionSupported());
  }, []);

  // The gauge shows the scam risk of the latest real scan
  const riskScore = currentRiskScore(scans);
  const status = currentRiskStatus(scans);
  const latestScan = scans[0];
  const statusColor = status === 'safe' ? '#34D399' : status === 'caution' ? '#F59E0B' : '#F43F5E';
  const statusLabel = latestScan
    ? riskLevelLabel(latestScan.riskLevel, language)
    : language === 'ar' ? 'لا تهديدات' : 'No Threats';
  const statusMessage = !latestScan
    ? language === 'ar' ? 'لم يتم رصد أي تهديدات.' : 'No current threats detected.'
    : status === 'safe'
    ? language === 'ar' ? 'آخر فحص يبدو آمناً.' : 'Your last scan looks safe.'
    : status === 'caution'
    ? language === 'ar' ? 'علامات مشبوهة في آخر فحص.' : 'Suspicious signs in your last scan.'
    : language === 'ar' ? 'آخر فحص: احتيال عالي الخطورة.' : 'Your last scan is a high-risk scam.';

  // Keeps "2 mins ago" labels fresh
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const handleStartListening = async () => {
    setPermissionError(null);
    setRecognitionStatus('requesting_permission');

    const perm = await speechService.requestMicrophonePermission();
    if (!perm.granted) {
      setRecognitionStatus('error');
      setPermissionError(t.voice.micDenied);
      return;
    }

    speechService.startListening({
      lang: language,
      onResult: (payload) => {
        setTranscript(payload.transcript);
        setTextInput(payload.transcript);
      },
      onError: (err) => {
        setPermissionError(err);
      },
      onStatusChange: (status) => {
        setRecognitionStatus(status);
      },
    });
  };

  const handleStopListening = () => {
    speechService.stopListening();
    setRecognitionStatus('stopped');
  };

  const handleAnalyze = async (overrideText?: string, channel: ScanChannel = 'SMS / Message') => {
    const textToScan = (overrideText || textInput || transcript).trim();
    if (!textToScan || scanInFlight.current || imageInFlight.current) return;
    scanInFlight.current = true;

    if (recognitionStatus === 'listening') {
      speechService.stopListening();
      setRecognitionStatus('stopped');
    }

    setIsAnalyzing(true);
    try {
      const scan = await runScan(textToScan, language, {
        userType: shieldMode === 'business' ? 'UAE SME & Trader' : 'Individual / Tourist',
        channel,
      });
      setNow(Date.now());
      setFreshScanId(scan.id);
      setActiveScan(scan);
      onScanCompleted(scan);
    } finally {
      scanInFlight.current = false;
      setIsAnalyzing(false);
    }
  };

  // Reads the QR link and visible text out of an image, then scans what it found
  const handleImage = async (source: Blob | 'sample') => {
    if (scanInFlight.current || imageInFlight.current) return;
    imageInFlight.current = true;
    setIsReadingImage(true);
    setImageError(null);
    setPickerOpen(false);
    try {
      const found = await readImageForScan(source, language);
      setImagePreview(found.previewUrl);
      if (!found.message) {
        setImageError(
          language === 'ar'
            ? 'لم يُعثر على رمز QR أو نص مقروء في هذه الصورة.'
            : 'No QR code or readable text was found in this image.',
        );
        return;
      }
      setTranscript('');
      setTextInput(found.message);
      imageInFlight.current = false;
      await handleAnalyze(found.message, 'Screenshot / QR Code');
    } catch (error) {
      console.error('[Kural Kavasam] The image could not be read.', error);
      setImageError(language === 'ar' ? 'تعذرت قراءة هذه الصورة.' : 'This image could not be read.');
    } finally {
      imageInFlight.current = false;
      setIsReadingImage(false);
    }
  };

  // Bring the verdict into view once it appears
  useEffect(() => {
    if (activeScan) verdictRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeScan]);

  return (
    <div className="space-y-6">
      {/* =========================================================================
          MAIN HERO PANEL (Exact Reproduction of Image 1)
          ========================================================================= */}
      <div className="relative min-h-[480px] overflow-hidden border border-[#1C2C48] bg-[#070D1B]/55 p-5 shadow-2xl @container sm:p-6 xl:p-8">

        {/* Authentic Islamic Geometric Arch Pattern Overlays in Corners */}
        <div className="absolute top-0 left-0 w-80 h-80 -translate-x-16 -translate-y-16 pointer-events-none z-10">
          <UaeGeometricPattern className="w-full h-full" opacity={0.3} />
        </div>
        <div className="absolute top-0 right-0 w-80 h-80 translate-x-16 -translate-y-16 pointer-events-none z-10">
          <UaeGeometricPattern className="w-full h-full" opacity={0.25} />
        </div>

        <div className="relative z-20 flex flex-col @xl:flex-row gap-5 min-h-[430px]">
        <div className="flex-1 min-w-0 flex flex-col justify-between">
        {/* Central Content */}
        <div className="relative z-20 flex flex-col items-center text-center max-w-3xl mx-auto pt-2">
          {/* UAE Cyber Safety Platform Badge (Matching Image 1) */}
          <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 border border-[#23385E] bg-[#0C172E]/95 px-3.5 py-1.5 text-xs font-semibold text-slate-200 mb-4 shadow-md backdrop-blur-md">
            <span className="text-sm">🇦🇪</span>
            <span className="font-sans">
              {language === 'ar' ? 'منصة الأمان السيبراني بدولة الإمارات' : 'UAE Cyber Safety Platform'}
            </span>
            <span className="text-slate-500">·</span>
            <span className="flex flex-wrap items-center gap-x-1 gap-y-0.5 font-mono text-[10px] leading-relaxed sm:text-[11px]">
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                {language === 'ar' ? 'نقطة فحص مباشرة مهيأة' : 'Live scan endpoint configured'}
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-[#F0D98A]">
                {language === 'ar'
                  ? 'Pinecone RAG وحارس المكالمات ضمن المرحلة الثانية'
                  : 'Pinecone RAG & Call Guardian planned for Phase 2'}
              </span>
            </span>
          </div>

          {/* Main Headline (Matching Image 1: Exact 2 Lines) */}
          <h1 className="text-2xl @xl:text-3xl @4xl:text-4xl @6xl:text-[44px] font-black text-white tracking-tight leading-[1.2] drop-shadow-md">
            {language === 'ar' ? (
              <>
                <span className="block">احمِ نفسك من</span>
                <span className="block mt-1">
                  احتيال{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5D061] via-[#D4AF37] to-[#C5A880]">
                    الإمارات
                  </span>{' '}
                  السيبراني
                </span>
              </>
            ) : (
              <>
                <span className="block">Protect Yourself from</span>
                <span className="block mt-1">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5D061] via-[#D4AF37] to-[#C5A880]">
                    UAE
                  </span>{' '}
                  Cyber Scams & Fraud
                </span>
              </>
            )}
          </h1>

          <div className="mt-4 w-full max-w-3xl border border-[#D4AF37]/45 bg-[#060B17]/85 px-3 py-2.5 text-center text-[10px] leading-relaxed text-slate-200 shadow-md sm:text-xs">
            <p>
              <span className="font-bold text-[#F0D98A]">{language === 'ar' ? 'الفئات المحمية:' : 'Protected Segments:'}</span>{' '}
              {language === 'ar'
                ? 'سكان الإمارات | السياح | المقيمون الأجانب | الشركات الصغيرة والتجار'
                : 'UAE Residents | Tourists | Expats | SMEs & Traders'}
            </p>
            <p className="mt-1">
              <span className="font-bold text-[#F0D98A]">{language === 'ar' ? 'القنوات:' : 'Channels:'}</span>{' '}
              {language === 'ar'
                ? 'SMS / WhatsApp | رموز QR ولقطات الشاشة | المكالمات الصوتية | فحص البنوك / IBAN'
                : 'SMS/WhatsApp | QR & Screenshots | Voice Calls | Bank/IBAN X-Ray'}
            </p>
          </div>

          {/* Subtitle (Matching Image 1) */}
          <p className="mt-3 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed drop-shadow">
            {language === 'ar'
              ? 'حلل المكالمات المشبوهة، ورسائل SMS، والإشعارات المصرفية. احصل على إرشادات فورية بالعربية أو الإنجليزية عبر مساعدنا الصوتي.'
              : 'Analyze suspicious calls, SMS, and messages. Get instant safety advice in English or Arabic, with our AI-powered assistant.'}
          </p>

          {/* 4 Feature Action Chips Row (Matching Image 1) */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs">
            <button
              onClick={() => setCurrentTab('checker')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0E1930]/90 hover:bg-[#16274B] border border-[#203358] text-slate-300 hover:text-white transition-colors backdrop-blur-sm"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === 'ar' ? 'اكتشاف الاحتيال' : 'Detect Scams'}</span>
            </button>
            <button
              onClick={() => handleStartListening()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0E1930]/90 hover:bg-[#16274B] border border-[#203358] text-slate-300 hover:text-white transition-colors backdrop-blur-sm"
            >
              <Mic className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{language === 'ar' ? 'إرشاد صوتي' : 'Get Voice Guidance'}</span>
            </button>
            <button
              onClick={() => setCurrentTab('knowledge')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0E1930]/90 hover:bg-[#16274B] border border-[#203358] text-slate-300 hover:text-white transition-colors backdrop-blur-sm"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              <span>{language === 'ar' ? 'تعلم نصائح الأمان' : 'Learn Safety Tips'}</span>
            </button>
            <button
              onClick={() => setCurrentTab('reports')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0E1930]/90 hover:bg-[#16274B] border border-[#203358] text-slate-300 hover:text-white transition-colors backdrop-blur-sm"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'ar' ? 'إبلاغ عن واقعة' : 'Report Incidents'}</span>
            </button>
          </div>
        </div>

        {/* Center: Glowing Voice Assistant Microphone Core with Waveforms (Matching Image 1) */}
        <div className="relative z-20 my-6 flex flex-col items-center">
          <div className="flex items-center justify-center gap-4 sm:gap-8 w-full max-w-xl">
            {/* Left Soundwave Equalizer */}
            <div className="flex items-center gap-1 sm:gap-1.5 h-12 w-28 sm:w-36 justify-end">
              {recognitionStatus === 'listening' ? (
                <>
                  <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-1" />
                  <span className="w-1.5 rounded-full bg-[#D4AF37] animate-voice-wave-2" />
                  <span className="w-1.5 rounded-full bg-emerald-300 animate-voice-wave-3" />
                  <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-4" />
                  <span className="w-1.5 rounded-full bg-[#D4AF37] animate-voice-wave-5" />
                  <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-6" />
                </>
              ) : (
                <div className="flex items-center gap-1.5 opacity-60">
                  <span className="w-1 h-3 rounded-full bg-emerald-400" />
                  <span className="w-1 h-6 rounded-full bg-emerald-400" />
                  <span className="w-1 h-4 rounded-full bg-[#D4AF37]" />
                  <span className="w-1 h-8 rounded-full bg-emerald-400" />
                  <span className="w-1 h-5 rounded-full bg-emerald-400" />
                  <span className="w-1 h-3 rounded-full bg-emerald-400" />
                </div>
              )}
            </div>

            {/* Glowing Center Microphone Disc Button */}
            <div className="relative">
              {recognitionStatus === 'listening' && (
                <div className="absolute -inset-3 rounded-full bg-emerald-500/30 animate-ping" />
              )}
              <button
                onClick={
                  recognitionStatus === 'listening'
                    ? handleStopListening
                    : handleStartListening
                }
                disabled={!isSpeechSupported}
                className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 flex flex-col items-center justify-center transition-all duration-300 transform active:scale-95 shadow-2xl ${
                  recognitionStatus === 'listening'
                    ? 'bg-gradient-to-tr from-rose-600 to-rose-500 text-white shadow-rose-950/60 ring-4 ring-rose-500/30'
                    : 'bg-gradient-to-tr from-[#10B981] via-[#059669] to-[#047857] text-white shadow-emerald-950/60 hover:scale-105 ring-4 ring-emerald-500/25'
                }`}
                aria-label="Toggle Voice Analysis"
              >
                <div className="w-full h-full rounded-full bg-[#070F22]/95 flex flex-col items-center justify-center p-2 text-center">
                  {recognitionStatus === 'listening' ? (
                    <>
                      <MicOff className="w-7 h-7 sm:w-8 sm:h-8 text-rose-400 animate-pulse" />
                      <span className="text-[11px] font-bold text-rose-300 mt-1 uppercase font-mono">
                        {language === 'ar' ? 'إيقاف' : 'Stop'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                      <span className="text-[11px] font-bold text-white mt-1 leading-tight font-sans">
                        {language === 'ar' ? 'اضغط للتحدث' : 'Tap to Speak'}
                      </span>
                      <span className="text-[9px] text-slate-400 mt-0.5 hidden sm:block">
                        {language === 'ar' ? 'أو اكتب رسالتك' : 'or type your message'}
                      </span>
                    </>
                  )}
                </div>
              </button>
            </div>

            {/* Right Soundwave Equalizer */}
            <div className="flex items-center gap-1 sm:gap-1.5 h-12 w-28 sm:w-36 justify-start">
              {recognitionStatus === 'listening' ? (
                <>
                  <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-6" />
                  <span className="w-1.5 rounded-full bg-[#D4AF37] animate-voice-wave-5" />
                  <span className="w-1.5 rounded-full bg-emerald-300 animate-voice-wave-4" />
                  <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-3" />
                  <span className="w-1.5 rounded-full bg-[#D4AF37] animate-voice-wave-2" />
                  <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-1" />
                </>
              ) : (
                <div className="flex items-center gap-1.5 opacity-60">
                  <span className="w-1 h-3 rounded-full bg-emerald-400" />
                  <span className="w-1 h-5 rounded-full bg-emerald-400" />
                  <span className="w-1 h-8 rounded-full bg-emerald-400" />
                  <span className="w-1 h-4 rounded-full bg-[#D4AF37]" />
                  <span className="w-1 h-6 rounded-full bg-emerald-400" />
                  <span className="w-1 h-3 rounded-full bg-emerald-400" />
                </div>
              )}
            </div>
          </div>

          {/* Transcript Preview if voice active */}
          {transcript && (
            <div className="w-full max-w-xl mt-3 p-3 rounded-xl bg-[#091326]/95 backdrop-blur-md border border-[#23395E] text-xs font-mono text-slate-200 flex items-center justify-between gap-2 shadow-lg">
              <span className="line-clamp-1 italic text-emerald-300">
                &ldquo;{transcript}&rdquo;
              </span>
              <button
                onClick={() => {
                  setTranscript('');
                  setTextInput('');
                }}
                className="text-slate-400 hover:text-white shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Permission Error notice */}
          {permissionError && (
            <div className="mt-2 text-xs text-rose-300 bg-rose-950/60 px-3 py-1 rounded-lg border border-rose-800/40">
              {permissionError}
            </div>
          )}
        </div>

        {/* Bottom Message Input Bar (Matching Image 1) */}
        <div className="relative z-20 max-w-2xl w-full mx-auto">
          {/* Who is being protected: decides which quick tests are offered */}
          <div
            role="group"
            aria-label={language === 'ar' ? 'وضع الحماية' : 'Shield mode'}
            className="mb-3 mx-auto w-fit max-w-full flex flex-wrap justify-center gap-1 p-1 rounded-full bg-[#0B152B]/95 border border-[#D4AF37]/40 backdrop-blur-md"
          >
            {SHIELD_MODES.map((option) => (
              <button
                key={option.mode}
                type="button"
                aria-pressed={shieldMode === option.mode}
                onClick={() => setShieldMode(option.mode)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors ${
                  shieldMode === option.mode
                    ? 'bg-[#D4AF37] text-[#0B1429]'
                    : 'text-[#F0D98A] hover:bg-[#1A1408]'
                }`}
              >
                {option.icon}
                <span>{language === 'ar' ? option.labelAr : option.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center bg-[#0B152B]/95 rounded-2xl border border-[#22365A] p-2 pl-4 rtl:pl-2 rtl:pr-4 shadow-2xl backdrop-blur-md">
            <Keyboard className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleAnalyze();
              }}
              placeholder={
                language === 'ar'
                  ? 'اكتب رسالتك أو صف المكالمة المشبوهة هنا...'
                  : 'Type your message here...'
              }
              className="w-full bg-transparent border-0 px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-0"
            />
            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={language === 'ar' ? 'فحص لقطة شاشة أو رمز QR' : 'Scan Screenshot / QR'}
                  className="h-10 px-2.5 mr-2 rounded-xl inline-flex items-center gap-1.5 shrink-0 text-[11px] font-bold bg-[#1A1408] hover:bg-[#2A200C] border border-[#D4AF37]/60 text-[#F0D98A] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isReadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
                  <span className="max-w-[5.5rem] @3xl:max-w-none @3xl:whitespace-nowrap text-left text-[10px] @3xl:text-[11px] leading-tight">
                    {language === 'ar' ? 'فحص لقطة / QR' : 'Scan Screenshot / QR'}
                  </span>
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                className="w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0B1429] border border-[#D4AF37]/60 text-slate-200 p-4 space-y-2.5 shadow-2xl"
              >
                <p className="text-xs font-bold text-[#F0D98A]">
                  {language === 'ar' ? 'فحص لقطة شاشة أو رمز QR للدفع' : 'Scan a screenshot or payment QR code'}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-[#0E1930] hover:bg-[#16274B] border border-[#D4AF37]/50 text-[#F0D98A] transition-colors"
                >
                  <ImageUp className="w-4 h-4" />
                  <span>{language === 'ar' ? 'اختر صورة (PNG أو JPG أو WEBP)' : 'Choose Image (PNG, JPG, WEBP)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleImage('sample')}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#98722B] via-[#7B591E] to-[#593E12] hover:brightness-110 text-white ring-1 ring-[#D4AF37]/50 transition"
                >
                  <QrCode className="w-4 h-4" />
                  <span>{language === 'ar' ? 'جرّب صورة QR إماراتية مزيفة' : 'Try Sample Fake UAE QR Image'}</span>
                </button>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {language === 'ar'
                    ? 'تُقرأ الصورة داخل متصفحك. يُرسل للفحص رابط رمز QR والنص المقروء فقط.'
                    : 'The image is read inside your browser. Only the QR code link and the readable text are sent for the scan.'}
                </p>
              </PopoverContent>
            </Popover>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              aria-label={language === 'ar' ? 'رفع لقطة شاشة أو صورة QR' : 'Upload screenshot or QR image'}
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) void handleImage(file);
              }}
            />
            <button
              onClick={() => void handleAnalyze()}
              disabled={busy || (!textInput.trim() && !transcript.trim())}
              className="w-10 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center shrink-0 transition-transform active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
              aria-label="Send Analysis"
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>

          {/* Judge demo mode: one-click UAE scam simulator */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wide text-[#D4AF37]">
              <Zap className="w-3 h-3" />
              <span>{language === 'ar' ? 'اختبار سريع' : 'Quick test'}</span>
            </span>
            {DEMO_SCAMS[shieldMode].map((demo) => (
              <button
                key={demo.label}
                onClick={() => {
                  setTranscript('');
                  setTextInput(demo.text);
                  const channel = demo.label.startsWith('Simulate Phone Call')
                    ? 'Voice Call Transcript'
                    : 'SMS / Message';
                  void handleAnalyze(demo.text, channel);
                }}
                disabled={busy}
                title={demo.text}
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#1A1408]/90 hover:bg-[#2A200C] border border-[#D4AF37]/50 text-[#F0D98A] transition-colors backdrop-blur-sm disabled:opacity-50"
              >
                {language === 'ar' ? demo.labelAr : demo.label}
              </button>
            ))}
          </div>
          {isReadingImage && (
            <p role="status" className="mt-2 text-center text-[11px] text-[#F0D98A] font-mono">
              {language === 'ar' ? 'جارٍ قراءة رمز QR والنص من الصورة...' : 'Reading the QR code and text in the image...'}
            </p>
          )}
          {(imageError || (imagePreview && !isReadingImage)) && (
            <div className="mt-2 flex items-center justify-center gap-2 text-[11px]">
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt={language === 'ar' ? 'الصورة التي تم فحصها' : 'Scanned image'}
                  className="w-10 h-10 rounded-lg object-cover border border-[#D4AF37]/50"
                />
              )}
              {imageError ? (
                <span role="alert" className="text-rose-300">{imageError}</span>
              ) : (
                <span className="text-slate-300">
                  {language === 'ar' ? 'تم استخراج محتوى الصورة وإرساله للفحص.' : 'Image content was read and sent for the scan.'}
                </span>
              )}
            </div>
          )}
          {isAnalyzing && (
            <p role="status" className="mt-2 text-center text-[11px] text-emerald-300 font-mono">
              {language === 'ar' ? 'جارٍ التحقق من قاعدة المعرفة الإماراتية...' : 'Analyzing via UAE Knowledge Base...'}
            </p>
          )}
        </div>
        </div>

        {/* Floating Session Safety Score Card (Top Right of Hero on Desktop - Matching Image 1) */}
        <div data-testid="safety-score-card" className="w-full @xl:w-52 @4xl:w-60 shrink-0 @xl:self-start p-4 rounded-2xl bg-[#081226]/90 border border-[#1E3052] shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-bold text-white mb-2">
            <div className="w-5 h-5 rounded-md bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="font-sans font-bold text-[13px]">
              {language === 'ar' ? 'درجة خطر الاحتيال' : 'Scam Risk Score'}
            </span>
          </div>

          {/* SVG Semi-Circular Gauge Matching Image 1 Exactly */}
          <div className="flex flex-col items-center my-1">
            <div className="relative w-36 h-20 flex items-center justify-center">
              <svg viewBox="0 0 120 70" className="w-full h-full">
                {/* Background Track */}
                <path
                  d="M 12 60 A 48 48 0 0 1 108 60"
                  fill="none"
                  stroke="#16233B"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Active Score Arc */}
                <path
                  d="M 12 60 A 48 48 0 0 1 108 60"
                  fill="none"
                  stroke={statusColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray="150"
                  strokeDashoffset={150 - (150 * riskScore) / 100}
                  className="transition-all duration-700 ease-out"
                />
              </svg>

              {/* Centered Score */}
              <div className="absolute bottom-1 inset-x-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black font-mono text-white leading-none">
                  {riskScore}%
                </span>
              </div>
            </div>

            <span className="text-xs font-bold flex items-center gap-1 mt-1" style={{ color: statusColor }}>
              <span>{status === 'safe' ? '✓' : '!'}</span>
              <span>{statusLabel}</span>
            </span>
          </div>

          {/* Current threat status */}
          <div className="mt-3 p-2 rounded-xl bg-[#060C1A] border border-[#162540] flex items-center gap-2 text-[11px] text-slate-300">
            {status === 'safe' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : status === 'caution' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span className="leading-tight">{statusMessage}</span>
          </div>
        </div>
        </div>
      </div>

      {/* Verdict of the latest or selected scan */}
      {activeScan && (
        <div ref={verdictRef} className="scroll-mt-28">
          <VerdictCard
            scan={activeScan}
            language={language}
            autoSpeak={activeScan.id === freshScanId}
            onOpenSource={onOpenSource}
            onClose={() => {
              setFreshScanId(null);
              setActiveScan(null);
              setTextInput('');
              setTranscript('');
              setImagePreview(null);
              setImageError(null);
            }}
          />
        </div>
      )}

      {/* =========================================================================
          BOTTOM ROW: Recent Activity & A Safer Digital UAE (Matching Image 1)
          ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Left 2 Cols: Recent Activity Card */}
        <div data-testid="recent-activity" className="md:col-span-2 rounded-2xl bg-[#081022] border border-[#192A47] p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#14223A]">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white font-mono">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
              <span>{language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClearHistory}
                disabled={recentSessionScans.length === 0}
                className="text-[10px] font-semibold text-slate-400 underline underline-offset-2 transition-colors hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40 sm:text-xs"
              >
                {language === 'ar' ? 'مسح السجل' : 'Clear History'}
              </button>
              <button
                onClick={() => setCurrentTab('reports')}
                className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-semibold"
              >
                <span>{language === 'ar' ? 'عرض الكل' : 'View All'}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          </div>

          {/* Only real scans completed in this app session appear in Recent Activity. */}
          {recentSessionScans.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">
              {language === 'ar' ? 'لا توجد فحوصات بعد — اختبر رسالة في الأعلى' : 'No scans yet — test a message above'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-3">
              {recentSessionScans.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScan(item)}
                  className="p-3 rounded-xl bg-[#060C1A] hover:bg-[#0D182E] border border-[#14233C] hover:border-[#1E3356] transition-all flex items-center gap-3 text-left rtl:text-right"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      item.riskLevel === 'High'
                        ? 'bg-rose-950/80 text-rose-400 border border-rose-800'
                        : item.riskLevel === 'Medium'
                        ? 'bg-amber-950/80 text-amber-400 border border-amber-800'
                        : 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                    }`}
                  >
                    {item.riskLevel === 'High' ? (
                      <AlertOctagon className="w-4 h-4" />
                    ) : item.riskLevel === 'Medium' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-xs font-bold text-white truncate">
                        {item.riskLevel === 'High'
                          ? language === 'ar' ? 'رسالة عالية الخطورة' : 'High Risk Message'
                          : item.riskLevel === 'Medium'
                          ? language === 'ar' ? 'رسالة مشبوهة' : 'Suspicious Message'
                          : language === 'ar' ? 'رسالة آمنة' : 'Safe Message'}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[9px] font-mono ${item.engine === 'live' ? 'text-emerald-300' : 'text-amber-300'}`}>
                        <span className={`h-1.5 w-1.5 ${item.engine === 'live' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                        {item.engine === 'live'
                          ? language === 'ar' ? 'تحقق مباشر من قاعدة المعرفة' : 'Live knowledge check'
                          : language === 'ar' ? 'القواعد المدمجة' : 'Built-in rules'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 block truncate">{item.userMessage}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {language === 'ar' ? 'خطورة' : 'Risk'} {item.riskScore}% · {relativeTime(item.timestamp, now, language)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: A Safer Digital UAE Banner (Matching Image 1) */}
        <div className="rounded-2xl bg-gradient-to-br from-[#091224] via-[#070D1B] to-[#040812] border border-[#1E2E4E] p-5 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between mb-1">
            <UaeWavingFlag className="w-16 h-10 shadow-md" />
          </div>

          <div className="my-2">
            <h4 className="text-lg sm:text-xl font-black text-white tracking-tight leading-tight">
              {language === 'ar' ? 'إمارات رقمية' : 'A Safer'}
            </h4>
            <h4 className="text-lg sm:text-xl font-black text-white tracking-tight leading-tight">
              {language === 'ar' ? 'أكثر أماناً' : 'Digital UAE'}
            </h4>
          </div>

          {/* Golden Skyline Artwork Base matching Image 1 */}
          <div className="pt-2">
            <DubaiSkylineIllustration className="w-full h-12 text-[#D4AF37]" />
          </div>
        </div>
      </div>
    </div>
  );
};
