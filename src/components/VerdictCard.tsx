import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Info,
  MessageCircle,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { Language } from '@/types';
import { speechService } from '@/services/speechService';
import {
  ScanRecord,
  buildEcrimeReport,
  familyAlertUrl,
  riskLevelLabel,
  shouldVoiceAlert,
  voiceAlertText,
} from '@/services/scanService';

interface VerdictCardProps {
  scan: ScanRecord;
  language: Language;
  onClose?: () => void;
  /** Read the verdict aloud by itself when the scan is risky enough */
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

export const VerdictCard: React.FC<VerdictCardProps> = ({ scan, language, onClose, autoSpeak = false, onOpenSource }) => {
  const ar = language === 'ar';
  const style = LEVEL_STYLE[scan.riskLevel];
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [copied, setCopied] = useState(false);

  // A different scan gets a fresh card
  useEffect(() => {
    setShowReport(false);
    setCopied(false);
    setIsSpeaking(false);
    if (autoSpeak && shouldVoiceAlert(scan.riskScore)) {
      speechService.speak(
        voiceAlertText(scan),
        scan.language,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false),
      );
    }
    return () => speechService.stopSpeaking();
    // Only a new scan restarts the alert
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan.id]);

  const levelLabel = riskLevelLabel(scan.riskLevel, language);

  const handleListen = () => {
    if (isSpeaking) {
      speechService.stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const started = speechService.speak(
      voiceAlertText(scan),
      scan.language,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false),
    );
    if (!started) setIsSpeaking(false);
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
      <div className="p-5 sm:p-6 space-y-5">
        {/* Verdict header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${style.badge}`}
            >
              {style.icon}
              <span>{levelLabel}</span>
            </span>
            <span className="text-xs font-mono text-slate-300">
              {ar ? 'درجة الخطورة' : 'Risk Score'}{' '}
              <span className="text-white font-black text-base">{scan.riskScore}</span>
              <span className="text-slate-500">/100</span>
            </span>
            <span
              data-testid="engine-badge"
              className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                scan.engine === 'live'
                  ? 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10'
                  : 'border-[#D4AF37]/40 text-[#E8C766] bg-[#D4AF37]/10'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${scan.engine === 'live' ? 'bg-emerald-400' : 'bg-amber-400'}`}
              />
              {scan.engine === 'live'
                ? ar
                  ? 'تحقق مباشر من قاعدة المعرفة'
                  : 'Live knowledge check'
                : ar
                ? 'القواعد المحلية'
                : 'Built-in rules'}
            </span>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              aria-label={ar ? 'إغلاق' : 'Close verdict'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#12203A]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="h-1.5 rounded-full bg-[#14223A] overflow-hidden">
          <div className={`h-full ${style.bar} transition-all duration-700`} style={{ width: `${scan.riskScore}%` }} />
        </div>

        <blockquote className="text-xs text-slate-300 italic font-mono bg-[#060C1A] border border-[#16253F] rounded-xl p-3 break-words">
          &ldquo;{scan.userMessage}&rdquo;
        </blockquote>

        {scan.reason && <p className="text-sm text-slate-100 leading-relaxed">{scan.reason}</p>}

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

        <div>
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#E8C766] mb-2 font-mono">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{ar ? 'مصادر المعرفة الإماراتية الموثقة' : 'Verified UAE Knowledge Sources'}</span>
          </h4>
          {scan.retrievedSources.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {scan.retrievedSources.map((source) => (
                <button
                  key={source}
                  type="button"
                  onClick={() => onOpenSource?.(source)}
                  title={ar ? 'افتح في مركز المعرفة' : 'Open in Knowledge Centre'}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#D4AF37]/10 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/40 hover:border-[#D4AF37] text-[#F0D98A] transition-colors"
                >
                  <span>{source}</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              ))}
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

        {/* Actions */}
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            onClick={handleListen}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0E1930] hover:bg-[#16274B] border border-[#D4AF37]/50 text-[#F0D98A] transition-colors"
          >
            {isSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isSpeaking ? (ar ? 'إيقاف القراءة' : 'Stop Listening') : ar ? 'استمع للنصيحة' : 'Listen to Advice'}</span>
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
