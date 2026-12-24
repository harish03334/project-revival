import React, { useEffect, useState } from 'react';
import { AlertTriangle, BellOff, Check, Copy, Square, Trash2, Volume2, X } from 'lucide-react';
import { Language } from '@/types';
import { speechService } from '@/services/speechService';
import {
  ScanRecord,
  buildEcrimeReport,
  relativeTime,
  verdictLabel,
  voiceAlertText,
  warningSummary,
} from '@/services/scanService';

interface GuardianTimelineProps {
  open: boolean;
  onClose: () => void;
  scans: ScanRecord[];
  language: Language;
  onClear: () => void;
}

const BADGE = {
  High: 'bg-rose-600 text-white',
  Medium: 'bg-amber-500 text-[#1A1203]',
  Low: 'bg-emerald-600 text-white',
} as const;

export const GuardianTimeline: React.FC<GuardianTimelineProps> = ({
  open,
  onClose,
  scans,
  language,
  onClear,
}) => {
  const ar = language === 'ar';
  const [now, setNow] = useState(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setSpeakingId((current) => {
        if (current) speechService.stopSpeaking();
        return null;
      });
      return;
    }
    setNow(Date.now());
    setCopiedId(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleReplay = (scan: ScanRecord) => {
    if (speakingId === scan.id) {
      speechService.stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const started = speechService.speak(
      voiceAlertText(scan),
      scan.language,
      () => setSpeakingId(scan.id),
      () => setSpeakingId((current) => (current === scan.id ? null : current)),
    );
    if (!started) setSpeakingId(null);
  };

  const handleCopy = async (scan: ScanRecord) => {
    try {
      await navigator.clipboard.writeText(buildEcrimeReport(scan));
      setCopiedId(scan.id);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm transition-opacity duration-200 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={ar ? 'تنبيهات الاحتيال وسجل الصوت' : 'Scam Alerts & Voice History'}
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-gradient-to-b from-[#0B1429] to-[#060B17] border-l border-[#D4AF37]/60 shadow-[-12px_0_40px_rgba(0,0,0,0.6)] flex flex-col transition-transform duration-200 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#1C2C48]">
          <div className="min-w-0">
            <h2 className="text-base font-black text-[#F0D98A] leading-snug">
              {ar ? 'تنبيهات الاحتيال وسجل الصوت' : 'Scam Alerts & Voice History'}
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {ar ? 'كل رسالة فحصتها مع شرحها الصوتي، الأحدث أولاً' : 'Every message you scanned, with its voice explanation, newest first'}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label={ar ? 'إغلاق التنبيهات' : 'Close alerts'}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-[#12203A] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {scans.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 px-6">
              <BellOff className="w-8 h-8 text-[#D4AF37]/60" />
              <p className="text-sm font-bold text-white">{ar ? 'لا توجد تنبيهات بعد' : 'No alerts yet'}</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                {ar
                  ? 'ستظهر هنا كل رسالة تفحصها مع مستوى خطورتها.'
                  : 'Every message you scan will appear here with its risk level.'}
              </p>
            </div>
          ) : (
            scans.map((scan) => (
              <article
                key={scan.id}
                data-testid="timeline-card"
                className="rounded-2xl bg-[#081022] border border-[#1C2C48] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-1 rounded-md text-[11px] font-black ${BADGE[scan.riskLevel]}`}>
                    {scan.riskScore}% {verdictLabel(scan.riskLevel, language)}
                  </span>
                  <time
                    dateTime={new Date(scan.timestamp).toISOString()}
                    className="text-[10px] font-mono text-slate-400 text-right"
                  >
                    {relativeTime(scan.timestamp, now, language)} ·{' '}
                    {new Date(scan.timestamp).toLocaleTimeString(ar ? 'ar-AE' : 'en-GB', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
                <p dir="auto" className="text-xs text-slate-200 font-mono leading-relaxed line-clamp-4 break-words">
                  {scan.userMessage}
                </p>
                {warningSummary(scan) && (
                  <p
                    data-testid="warning-summary"
                    className={`flex gap-1.5 text-[11px] leading-relaxed ${
                      scan.riskLevel === 'Low' ? 'text-slate-400' : 'text-rose-200'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span className="line-clamp-3">{warningSummary(scan)}</span>
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleReplay(scan)}
                    className="inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-[11px] font-bold bg-[#0E1930] hover:bg-[#16274B] border border-[#D4AF37]/40 text-[#F0D98A] transition-colors"
                  >
                    {speakingId === scan.id ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>
                      {speakingId === scan.id
                        ? ar ? 'إيقاف الصوت' : 'Stop Voice'
                        : ar ? 'استمع لصوت الاحتيال' : 'Listen to Scam Voice'}
                    </span>
                  </button>
                  <button
                    onClick={() => handleCopy(scan)}
                    className="inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-[11px] font-bold bg-[#0E1930] hover:bg-[#16274B] border border-[#22365A] text-slate-200 transition-colors"
                  >
                    {copiedId === scan.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>
                      {copiedId === scan.id
                        ? ar ? 'تم نسخ البلاغ' : 'Report Copied'
                        : ar ? 'نسخ تقرير eCrime' : 'Copy eCrime Report'}
                    </span>
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="px-4 py-4 border-t border-[#1C2C48]">
          <button
            onClick={onClear}
            disabled={scans.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border border-[#D4AF37] text-[#F0D98A] hover:bg-[#D4AF37]/10 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>{ar ? 'مسح التنبيهات' : 'Clear Notifications'}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
