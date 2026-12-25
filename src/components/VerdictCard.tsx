import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Languages,
  ShieldCheck,
  Info,
  MessageCircle,
  Square,
  ShieldAlert,
  Volume2,
  X,
} from 'lucide-react';
import { Language } from '@/types';
import { speechService } from '@/services/speechService';
import { KNOWLEDGE_ARTICLES } from '@/data/knowledgeBase';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  ScanRecord,
  buildEcrimeReport,
  familyAlertUrl,
  knowledgeArticleForSource,
  domainXray,
  VOICE_LANGUAGES,
  type VoiceLanguage,
  verdictLabel,
  voiceAlertText,
} from '@/services/scanService';

interface VerdictCardProps {
  scan: ScanRecord;
  language: Language;
  preferredVoiceLanguage?: VoiceLanguage | null;
  onVoiceLanguageChange?: (language: VoiceLanguage) => void;
  onClose?: () => void;
  /** Read a newly completed scan aloud. */
  autoSpeak?: boolean;
  onOpenSource?: (source: string) => void;
}

const LEVEL_STYLE = {
  High: {
    badge: 'bg-rose-950/80 text-rose-300 border-rose-700',
    ring: 'border-rose-800/60',
    bar: 'bg-rose-500',
    icon: <AlertOctagon className="w-4 h-4" />,
  },
  Medium: {
    badge: 'bg-amber-950/80 text-amber-300 border-amber-700',
    ring: 'border-amber-800/60',
    bar: 'bg-amber-400',
    icon: <AlertTriangle className="w-4 h-4" />,
  },
  Low: {
    badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-700',
    ring: 'border-[#D4AF37]/40',
    bar: 'bg-emerald-400',
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
} as const;

export const VerdictCard: React.FC<VerdictCardProps> = ({
  scan,
  language,
  preferredVoiceLanguage,
  onVoiceLanguageChange,
  onClose,
  autoSpeak = false,
  onOpenSource,
}) => {
  const ar = language === 'ar';
  const style = LEVEL_STYLE[scan.riskLevel];
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [copied, setCopied] = useState(false);
  // Language the warning is spoken in; starts as the language of the scan
  const [localVoiceLanguage, setLocalVoiceLanguage] = useState<VoiceLanguage>(scan.language);
  const voiceLanguage = preferredVoiceLanguage ?? localVoiceLanguage;
  const [voiceFallbackActive, setVoiceFallbackActive] = useState(false);
  const xray = domainXray(scan.userMessage);

  // A different scan gets a fresh card
  useEffect(() => {
    setShowReport(false);
    setCopied(false);
    setIsSpeaking(false);
    setVoiceFallbackActive(false);
    const scanVoiceLanguage = preferredVoiceLanguage ?? scan.language;
    if (!preferredVoiceLanguage) setLocalVoiceLanguage(scan.language);
    if (autoSpeak) {
      const playbackLanguage = speechService.resolveVoiceLanguage(scanVoiceLanguage);
      const started = speechService.speak(
        voiceAlertText(scan, playbackLanguage),
        playbackLanguage,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false),
      );
      setVoiceFallbackActive(started && playbackLanguage !== scanVoiceLanguage);
    }
    return () => speechService.stopSpeaking();
    // A new scan is read in the currently selected Expat Voice Shield language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan.id]);

  const levelLabel = verdictLabel(scan.riskLevel, language);

  const speakIn = (lang: VoiceLanguage) => {
    const playbackLanguage = speechService.resolveVoiceLanguage(lang);
    const started = speechService.speak(
      voiceAlertText(scan, playbackLanguage),
      playbackLanguage,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false),
    );
    setVoiceFallbackActive(started && playbackLanguage !== lang);
    if (!started) setIsSpeaking(false);
  };

  const handleListen = () => {
    if (isSpeaking) {
      speechService.stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    speakIn(voiceLanguage);
  };

  const report = buildEcrimeReport(scan);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      data-testid="verdict-card"
      className={`rounded-3xl bg-gradient-to-br from-[#0B1429] via-[#081022] to-[#060B17] border ${style.ring} shadow-2xl overflow-hidden`}
    >
      <div className="h-1 bg-gradient-to-r from-[#D4AF37]/20 via-[#D4AF37] to-[#D4AF37]/20" />
      <div className="p-4 sm:p-6 space-y-5">
        {/* Title */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="flex items-center gap-2 text-base sm:text-lg font-black text-[#F0D98A] leading-snug">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>{ar ? 'تحليل الاحتيال المباشر والتقرير الصوتي' : 'Live Scam Analysis & Voice Report'}</span>
          </h3>
          {onClose && (
            <button
              onClick={onClose}
              aria-label={ar ? 'إغلاق' : 'Close verdict'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#12203A] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <blockquote className="text-xs text-slate-300 italic font-mono bg-[#060C1A] border border-[#16253F] rounded-xl p-3 break-words">
          &ldquo;{scan.userMessage}&rdquo;
        </blockquote>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            data-testid="engine-badge"
            className={`inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full border ${
              scan.engine === 'live'
                ? 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10'
                : 'border-[#D4AF37]/40 text-[#E8C766] bg-[#D4AF37]/10'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${scan.engine === 'live' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {scan.engine === 'live'
              ? ar
                ? 'تحقق مباشر من قاعدة المعرفة'
                : 'Live knowledge check'
              : ar
              ? 'القواعد المحلية'
              : 'Built-in rules'}
          </span>
          <span
            data-testid="risk-badge"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-black ${style.badge}`}
          >
            {style.icon}
            <span>
              {scan.riskLevel === 'Low'
                ? `${levelLabel} · ${ar ? 'الخطورة' : 'risk'} ${scan.riskScore}%`
                : `${levelLabel} ${scan.riskScore}%`}
            </span>
          </span>
        </div>

        <div className="h-1.5 rounded-full bg-[#14223A] overflow-hidden">
          <div className={`h-full ${style.bar} transition-all duration-700`} style={{ width: `${scan.riskScore}%` }} />
        </div>

        {scan.reason && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-[#E8C766] mb-1.5 font-mono">
              {scan.riskLevel === 'Low'
                ? ar ? 'لماذا تبدو الرسالة آمنة' : 'Why This Looks Safe'
                : ar ? 'لماذا يُعد هذا احتيالاً' : 'Why This Is a Scam'}
            </h4>
            <p className="text-sm text-slate-100 leading-relaxed">{scan.reason}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-rose-950/20 border border-rose-900/50 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-rose-300 mb-2.5 font-mono">
              {ar ? 'مؤشرات التحذير' : 'Warning Indicators'}
            </h4>
            {scan.warningIndicators.length > 0 ? (
              <ul className="space-y-2">
                {scan.warningIndicators.map((item) => (
                  <li key={item} className="flex gap-2 text-xs text-slate-200 leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400">{ar ? 'لم تُرصد مؤشرات تحذير.' : 'No warning indicators found.'}</p>
            )}
          </div>

          <div className="rounded-2xl bg-emerald-950/20 border border-emerald-900/50 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-300 mb-2.5 font-mono">
              {ar ? 'الإجراءات الآمنة' : 'Safe Actions'}
            </h4>
            {scan.safeActions.length > 0 ? (
              <ul className="space-y-2">
                {scan.safeActions.map((item) => (
                  <li key={item} className="flex gap-2 text-xs text-slate-200 leading-relaxed">
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400">{ar ? 'لا توجد إجراءات مطلوبة.' : 'No action needed.'}</p>
            )}
          </div>
        </div>

        <div data-testid="domain-xray" className="rounded-2xl bg-[#060C1A] border border-[#D4AF37]/30 p-4">
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#E8C766] mb-2.5 font-mono">
            <Globe className="w-3.5 h-3.5" />
            <span>{ar ? 'فحص النطاق والجهة الرسمية' : 'Domain & Authority X-Ray'}</span>
          </h4>
          {xray.links.length > 0 ? (
            <ul className="space-y-2">
              {xray.links.map((link) => (
                <li key={link.host} className="flex flex-wrap items-center gap-2 text-xs">
                  <span dir="ltr" className="font-mono text-slate-100 break-all">{link.host}</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-bold ${
                      link.official
                        ? 'border-emerald-700 bg-emerald-950/60 text-emerald-300'
                        : 'border-rose-700 bg-rose-950/60 text-rose-300'
                    }`}
                  >
                    {link.official ? <CheckCircle2 className="w-3 h-3" /> : <AlertOctagon className="w-3 h-3" />}
                    <span>
                      {link.official
                        ? ar ? 'عنوان إماراتي ينتهي بـ .ae' : 'UAE address ending in .ae'
                        : ar ? 'ليس عنوان .gov.ae أو .ae — احتمال انتحال' : 'Not a .gov.ae / .ae address — possible spoof'}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">
              {ar ? 'لا توجد روابط في هذه الرسالة.' : 'No links found in this message.'}
            </p>
          )}
          <p className="mt-3 pt-3 border-t border-[#16253F] flex flex-wrap items-center gap-1.5 text-xs text-slate-200">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {xray.portalMatched
                ? ar ? 'البوابة الإماراتية الآمنة الموثقة:' : 'Verified safe UAE portal:'
                : ar ? 'للإبلاغ عبر البوابة الرسمية:' : 'Report it on the official portal:'}
            </span>
            <a
              href={`https://${xray.portal.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono font-bold text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
            >
              <span dir="ltr">{xray.portal.domain}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-slate-400">({ar ? xray.portal.name.ar : xray.portal.name.en})</span>
          </p>
        </div>

        <div>
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#E8C766] mb-2 font-mono">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{ar ? 'مصادر المعرفة الإماراتية الموثقة' : 'Verified UAE Knowledge Sources'}</span>
          </h4>
          {scan.retrievedSources.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {scan.retrievedSources.map((source) => {
                const article = KNOWLEDGE_ARTICLES.find((item) => item.id === knowledgeArticleForSource(source));
                return (
                  <Popover key={source}>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#D4AF37]/10 hover:bg-[#D4AF37]/25 data-[state=open]:bg-[#D4AF37]/25 border border-[#D4AF37]/40 hover:border-[#D4AF37] data-[state=open]:border-[#D4AF37] text-[#F0D98A] transition-colors"
                      >
                        <span>{source}</span>
                        <Info className="w-3 h-3" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      align="start"
                      data-testid="source-popover"
                      className="w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0B1429] border border-[#D4AF37]/60 text-slate-200 p-4 space-y-2.5 shadow-2xl"
                    >
                      <p className="text-[10px] font-mono uppercase tracking-wide text-[#E8C766]">
                        {ar ? 'القاعدة الإرشادية الإماراتية المطابقة' : 'Matched UAE advisory rule'}
                      </p>
                      {article ? (
                        <>
                          <p className="text-sm font-bold text-white leading-snug">{article.title}</p>
                          <p className="text-xs leading-relaxed text-slate-200">{article.uaeSpecificNote}</p>
                          <p className="text-[11px] font-mono text-emerald-300 leading-relaxed">
                            {article.verifiedOfficialContact}
                          </p>
                          <button
                            type="button"
                            onClick={() => onOpenSource?.(source)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#F0D98A] hover:text-white underline underline-offset-2"
                          >
                            <span>{ar ? 'افتح المقال كاملاً في مركز المعرفة' : 'Open the full article in Knowledge Centre'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        <p className="text-xs leading-relaxed text-slate-300">
                          {ar
                            ? 'هذا المرجع استرجعه التحقق المباشر، ولا يوجد له مقال مطابق في مركز المعرفة.'
                            : 'This reference was retrieved by the live knowledge check. The Knowledge Centre has no matching article for it.'}
                        </p>
                      )}
                      <p className="text-[10px] font-mono text-slate-500 break-all">{source}</p>
                    </PopoverContent>
                  </Popover>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              {ar ? 'لم تُسترجع مصادر لهذا الفحص.' : 'No knowledge sources were retrieved for this scan.'}
            </p>
          )}
        </div>

        {scan.uncertaintyNotes && (
          <p className="flex gap-2 text-[11px] text-slate-400 leading-relaxed">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-500" />
            <span>{scan.uncertaintyNotes}</span>
          </p>
        )}

        {scan.engine === 'local' && scan.fallbackReason && (
          <p
            data-testid="fallback-reason"
            className="flex gap-2 text-[11px] text-amber-300/90 leading-relaxed p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/25"
          >
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>
              {ar
                ? 'تعذر الوصول إلى التحقق المباشر، فتم استخدام القواعد المحلية: '
                : 'The live knowledge check could not answer, so built-in rules were used: '}
              <span className="font-mono">{scan.fallbackReason}</span>
            </span>
          </p>
        )}

        <div data-testid="voice-shield" className="rounded-2xl bg-[#060C1A] border border-[#D4AF37]/30 p-4">
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#E8C766] mb-2.5 font-mono">
            <Languages className="w-3.5 h-3.5" />
            <span>{ar ? 'لغة الدرع الصوتي للمقيمين' : 'Expat Voice Shield Language'}</span>
          </h4>
          <div className="flex flex-wrap gap-2">
            {VOICE_LANGUAGES.map((option) => (
              <button
                key={option.code}
                type="button"
                aria-pressed={voiceLanguage === option.code}
                onClick={() => {
                  setLocalVoiceLanguage(option.code);
                  onVoiceLanguageChange?.(option.code);
                  speakIn(option.code);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  voiceLanguage === option.code
                    ? 'bg-[#D4AF37] border-[#D4AF37] text-[#0B1429]'
                    : 'bg-[#0E1930] hover:bg-[#16274B] border-[#D4AF37]/40 text-[#F0D98A]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-400 leading-relaxed">
            {voiceFallbackActive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {ar ? 'التنبيه الصوتي نشط' : 'Voice Alert Active'}
              </span>
            ) : ar
              ? 'اختر لغة لسماع التحذير والخطوات الآمنة بها.'
              : 'Pick a language to hear the warning and safe steps in it.'}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            onClick={handleListen}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0E1930] hover:bg-[#16274B] border border-[#D4AF37]/50 text-[#F0D98A] transition-colors"
          >
            {isSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isSpeaking ? (ar ? 'إيقاف الصوت' : 'Stop Voice') : ar ? 'إعادة تشغيل الشرح الصوتي' : 'Replay Voice Explanation'}</span>
          </button>
          <button
            onClick={() => setShowReport((open) => !open)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#98722B] via-[#7B591E] to-[#593E12] hover:brightness-110 text-white ring-1 ring-[#D4AF37]/50 transition"
          >
            <FileText className="w-4 h-4" />
            <span>{ar ? 'إنشاء بلاغ الجرائم الإلكترونية الرسمي' : 'Generate Official UAE eCrime Report'}</span>
          </button>
          <a
            href={familyAlertUrl(scan)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{ar ? 'تنبيه فرد موثوق من العائلة' : 'Alert Trusted Family Member'}</span>
          </a>
        </div>

        {showReport && (
          <div className="rounded-2xl bg-[#050A15] border border-[#D4AF37]/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold text-white">
                {ar ? 'بلاغ لشرطة دبي 901 / أمان أبوظبي 8002626' : 'Report for Dubai Police eCrime 901 / Abu Dhabi Aman 800 2626'}
              </span>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#0E1930] hover:bg-[#16274B] border border-[#22365A] text-slate-200"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? (ar ? 'تم النسخ' : 'Copied') : ar ? 'نسخ البلاغ' : 'Copy Report'}</span>
              </button>
            </div>
            <pre dir="ltr" className="text-[11px] leading-relaxed text-slate-300 font-mono whitespace-pre-wrap break-words text-left">
              {report}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
};
