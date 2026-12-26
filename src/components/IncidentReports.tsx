import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileCheck,
  Gauge,
  ListChecks,
  Radar,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { Language } from '../types';
import { ScanRecord, ThreatCategory, relativeTime, threatCategoryOf, type VoiceLanguage } from '../services/scanService';
import { VerdictCard } from './VerdictCard';
import { type UAEEmirate } from '@/services/emirateRouting';

interface IncidentReportsProps {
  language: Language;
  voiceShieldLanguage: VoiceLanguage | null;
  onVoiceShieldLanguageChange: (language: VoiceLanguage) => void;
  selectedEmirate: UAEEmirate;
  scans: ScanRecord[];
  onStartScan: () => void;
}

const panel = 'relative rounded-2xl bg-[#081022] border border-[#192A47] p-4 sm:p-6 shadow-xl';

const PanelTitle: React.FC<{ icon: React.ReactNode; children: React.ReactNode }> = ({ icon, children }) => (
  <div className="mb-4">
    <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-200 font-mono">
      <span className="text-[#D4AF37]">{icon}</span>
      <span>{children}</span>
    </h3>
    <div className="mt-2 h-px bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/30 to-transparent rtl:bg-gradient-to-l" />
  </div>
);

export const IncidentReports: React.FC<IncidentReportsProps> = ({
  language,
  voiceShieldLanguage,
  onVoiceShieldLanguageChange,
  selectedEmirate,
  scans,
  onStartScan,
}) => {
  const ar = language === 'ar';
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [scans.length]);

  const total = scans.length;
  const high = scans.filter((s) => s.riskLevel === 'High').length;
  const medium = scans.filter((s) => s.riskLevel === 'Medium').length;
  const low = scans.filter((s) => s.riskLevel === 'Low').length;
  const average = total === 0 ? 0 : Math.round(scans.reduce((sum, s) => sum + s.riskScore, 0) / total);
  const ragVerified = scans.filter((s) => s.retrievedSources.length > 0).length;
  const selected = scans.find((s) => s.id === selectedId) ?? null;

  const categoryCounts: Record<ThreatCategory, number> = { delivery: 0, uaepass: 0, banking: 0, phishing: 0 };
  const sourceCounts = new Map<string, number>();
  for (const scan of scans) {
    const category = threatCategoryOf(scan);
    if (category) categoryCounts[category] += 1;
    for (const source of scan.retrievedSources) sourceCounts.set(source, (sourceCounts.get(source) ?? 0) + 1);
  }
  const topSources = [...sourceCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxCategory = Math.max(1, ...Object.values(categoryCounts));

  const kpis = [
    { label: ar ? 'إجمالي الفحوصات' : 'Total Scans', value: total, bar: 'bg-sky-400', share: total ? 100 : 0, icon: <ScanSearch className="w-4 h-4 text-sky-300" /> },
    { label: ar ? 'تهديدات عالية تم صدها' : 'High-Risk Threats Blocked', value: high, bar: 'bg-rose-500', share: total ? (high / total) * 100 : 0, icon: <ShieldAlert className="w-4 h-4 text-rose-300" /> },
    { label: ar ? 'رسائل آمنة موثقة' : 'Safe Messages Verified', value: low, bar: 'bg-emerald-400', share: total ? (low / total) * 100 : 0, icon: <ShieldCheck className="w-4 h-4 text-emerald-300" /> },
    { label: ar ? 'متوسط درجة الخطورة' : 'Average Risk Score', value: average, bar: 'bg-[#D4AF37]', share: average, icon: <Gauge className="w-4 h-4 text-[#E8C766]" /> },
  ];

  const categories: Array<{ id: ThreatCategory; label: string }> = [
    { id: 'delivery', label: ar ? 'بريد الإمارات / التوصيل' : 'Emirates Post / Delivery' },
    { id: 'uaepass', label: ar ? 'الهوية الرقمية / الجهات الحكومية' : 'UAE Pass / Gov ID' },
    { id: 'banking', label: ar ? 'البنوك / تحديث بيانات المصرف المركزي' : 'Banking / Central Bank KYC' },
    { id: 'phishing', label: ar ? 'تصيد عام' : 'General Phishing' },
  ];

  const stages = [
    { label: ar ? 'تم الفحص' : 'Scanned', value: total, color: 'text-sky-300 border-sky-500/60 bg-sky-950/40', icon: <ScanSearch className="w-3.5 h-3.5" /> },
    { label: ar ? 'تحقق معرفي' : 'RAG Verified', value: ragVerified, color: 'text-[#F0D98A] border-[#D4AF37]/60 bg-[#D4AF37]/10', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { label: ar ? 'صدر تحذير' : 'Warning Issued', value: high + medium, color: 'text-amber-300 border-amber-500/60 bg-amber-950/40', icon: <Siren className="w-3.5 h-3.5" /> },
    { label: ar ? 'بلاغ جاهز' : 'eCrime Report Ready', value: high, color: 'text-emerald-300 border-emerald-500/60 bg-emerald-950/40', icon: <FileCheck className="w-3.5 h-3.5" /> },
  ];

  const levels = [
    { label: ar ? 'عالية' : 'High', value: high, bar: 'bg-rose-500' },
    { label: ar ? 'متوسطة' : 'Medium', value: medium, bar: 'bg-amber-400' },
    { label: ar ? 'منخفضة' : 'Low', value: low, bar: 'bg-emerald-400' },
  ];

  const gaugeColor = average >= 70 ? '#F43F5E' : average >= 40 ? '#F59E0B' : '#34D399';

  return (
    <div className="space-y-5 @container">
      {/* Command-center title bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#070D1B] border border-[#1C2C48] px-5 py-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
            {ar ? 'مركز تقارير الحوادث' : 'Incident Reports'}{' '}
            <span className="text-[#D4AF37]">{ar ? 'المباشر' : 'Command Centre'}</span>
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {ar ? 'كل الأرقام هنا من فحوصات حقيقية أجريت في هذا التطبيق.' : 'Every figure here comes from real scans made in this app.'}
          </p>
        </div>
        <span className="flex items-center gap-2 text-[11px] font-mono text-emerald-300 px-3 py-1.5 rounded-full border border-emerald-700/50 bg-emerald-950/30">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>{ar ? `مباشر · ${total} فحص` : `LIVE · ${total} scan${total === 1 ? '' : 's'}`}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 @2xl:grid-cols-2 @5xl:grid-cols-[260px_minmax(0,1fr)_290px] gap-5">
        {/* LEFT: KPIs + average risk gauge */}
        <div className="space-y-5 order-1">
          <div className="grid grid-cols-2 gap-3">
            {kpis.map((kpi) => (
              <div key={kpi.label} className="rounded-xl bg-[#0A1326] border border-[#1B2B49] p-3">
                <div className="flex items-start justify-between">
                  <span className="text-2xl font-black font-mono text-white leading-none" data-testid="kpi-value">
                    {kpi.value}
                  </span>
                  {kpi.icon}
                </div>
                <span className="block mt-1.5 text-[10px] leading-tight text-slate-300 min-h-[24px]">{kpi.label}</span>
                <div className="mt-2 h-1 rounded-full bg-[#16233B] overflow-hidden">
                  <div className={`h-full ${kpi.bar} transition-all duration-700`} style={{ width: `${kpi.share}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className={panel}>
            <PanelTitle icon={<Gauge className="w-3.5 h-3.5" />}>{ar ? 'متوسط الخطورة' : 'Average Risk Level'}</PanelTitle>
            <div className="relative w-44 h-24 mx-auto">
              <svg viewBox="0 0 120 70" className="w-full h-full">
                <path d="M 12 60 A 48 48 0 0 1 108 60" fill="none" stroke="#16233B" strokeWidth="12" />
                <path
                  d="M 12 60 A 48 48 0 0 1 108 60"
                  fill="none"
                  stroke={gaugeColor}
                  strokeWidth="12"
                  strokeDasharray="150.8"
                  strokeDashoffset={150.8 - (150.8 * average) / 100}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute bottom-0 inset-x-0 text-center text-2xl font-black font-mono text-white">{average}</div>
            </div>
            <div className="flex justify-between text-[10px] font-mono text-slate-500 px-3">
              <span>0</span>
              <span>100</span>
            </div>
          </div>
        </div>

        {/* CENTER: lifecycle + scan log */}
        <div className="space-y-5 order-3 @2xl:col-span-2 @5xl:col-span-1 @5xl:order-2 min-w-0">
          <div className={panel}>
            <PanelTitle icon={<Activity className="w-3.5 h-3.5" />}>{ar ? 'مسار دورة الحادثة' : 'Incident Lifecycle Tracker'}</PanelTitle>
            <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-start gap-1 sm:gap-2">
              {stages.map((stage, index) => (
                <React.Fragment key={stage.label}>
                  {index > 0 && <ArrowRight className="w-4 h-4 mt-4 text-[#D4AF37] rtl:rotate-180" />}
                  <div className="flex flex-col items-center text-center min-w-0">
                    <div className={`w-12 h-12 rounded-xl border-2 flex flex-col items-center justify-center ${stage.color}`}>
                      <span className="text-base font-black font-mono leading-none">{stage.value}</span>
                    </div>
                    <span className="mt-2 flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-300 leading-tight">
                      <span className="hidden sm:inline text-slate-500">{stage.icon}</span>
                      <span>{stage.label}</span>
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className={panel}>
            <PanelTitle icon={<ListChecks className="w-3.5 h-3.5" />}>{ar ? 'سجل الفحوصات الحقيقية' : 'Live Scan Log'}</PanelTitle>
            {total === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-300">
                  {ar ? 'لا توجد فحوصات بعد — اختبر رسالة في المساعد' : 'No scans yet — test a message on the Safety Assistant'}
                </p>
                <button
                  onClick={onStartScan}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#98722B] via-[#7B591E] to-[#593E12] text-white ring-1 ring-[#D4AF37]/50 hover:brightness-110"
                >
                  <span>{ar ? 'ابدأ فحصاً' : 'Run a scan'}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            ) : (
              <ul className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {scans.map((scan) => (
                  <li key={scan.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(scan.id === selectedId ? null : scan.id)}
                      className={`w-full grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-2.5 rounded-xl border text-left rtl:text-right transition-colors ${
                        scan.id === selectedId
                          ? 'bg-[#12203A] border-[#D4AF37]/60'
                          : 'bg-[#060C1A] border-[#14233C] hover:border-[#1E3356]'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                          scan.riskLevel === 'High'
                            ? 'bg-rose-950/80 text-rose-400 border-rose-800'
                            : scan.riskLevel === 'Medium'
                            ? 'bg-amber-950/80 text-amber-400 border-amber-800'
                            : 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                        }`}
                      >
                        {scan.riskLevel === 'High' ? (
                          <AlertOctagon className="w-4 h-4" />
                        ) : scan.riskLevel === 'Medium' ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs text-slate-100 truncate">{scan.userMessage}</span>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {relativeTime(scan.timestamp, now, language)} ·{' '}
                          {scan.engine === 'live' ? (ar ? 'تحقق مباشر' : 'Live check') : ar ? 'قواعد محلية' : 'Built-in rules'}
                        </span>
                      </span>
                      <span className="text-sm font-black font-mono text-white shrink-0">{scan.riskScore}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT: threat categories, risk split, sources */}
        <div className="space-y-5 order-2 @5xl:order-3">
          <div className={panel}>
            <PanelTitle icon={<Radar className="w-3.5 h-3.5" />}>{ar ? 'فئات التهديد في الإمارات' : 'UAE Threat Categories'}</PanelTitle>
            <ul className="space-y-3.5">
              {categories.map((category, index) => (
                <li key={category.id}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 text-slate-200 min-w-0">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[#22365A] text-slate-400 shrink-0">
                        0{index + 1}
                      </span>
                      <span className="truncate">{category.label}</span>
                    </span>
                    <span className="font-mono font-bold text-white" data-testid={`category-${category.id}`}>
                      {categoryCounts[category.id]}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-[#14223A] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#98722B] to-[#F5D061] transition-all duration-700"
                      style={{ width: `${(categoryCounts[category.id] / maxCategory) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className={panel}>
            <PanelTitle icon={<ShieldAlert className="w-3.5 h-3.5" />}>{ar ? 'توزيع مستويات الخطورة' : 'Scans by Risk Level'}</PanelTitle>
            <div className="flex items-end justify-around gap-3 h-28">
              {levels.map((level) => (
                <div key={level.label} className="flex flex-col items-center justify-end h-full w-12">
                  <span className="text-[11px] font-mono text-white mb-1">{level.value}</span>
                  <div className="w-7 flex-1 rounded-md bg-[#14223A] flex items-end overflow-hidden">
                    <div
                      className={`w-full ${level.bar} transition-all duration-700`}
                      style={{ height: `${total ? (level.value / total) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1.5">{level.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={panel}>
            <PanelTitle icon={<BookOpen className="w-3.5 h-3.5" />}>{ar ? 'أكثر المصادر استرجاعاً' : 'Most Retrieved Sources'}</PanelTitle>
            {topSources.length === 0 ? (
              <p className="text-xs text-slate-400">{ar ? 'لم تُسترجع مصادر بعد.' : 'No sources retrieved yet.'}</p>
            ) : (
              <ul className="space-y-1.5">
                {topSources.map(([source, count]) => (
                  <li key={source} className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="truncate text-[#F0D98A]">{source}</span>
                    <span className="text-white font-bold">{count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {selected && (
        <VerdictCard
          scan={selected}
          language={language}
          preferredVoiceLanguage={voiceShieldLanguage}
          onVoiceLanguageChange={onVoiceShieldLanguageChange}
          selectedEmirate={selectedEmirate}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
};
