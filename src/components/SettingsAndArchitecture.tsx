import React, { useState } from 'react';
import {
  Layers,
  Lock,
  Trash2,
  CheckCircle,
  Cpu,
  Database,
  Radio,
  FileCheck,
  Bell,
  Mic,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { Language, ServiceStatus } from '../types';
import { translations } from '../localization/translations';
import { SYSTEM_SERVICES } from '../services/registry';

interface SettingsAndArchitectureProps {
  language: Language;
  sessionCount: number;
  onClearSession: () => void;
}

export const SettingsAndArchitecture: React.FC<SettingsAndArchitectureProps> = ({
  language,
  sessionCount,
  onClearSession,
}) => {
  const t = translations[language];
  const [clearedNotice, setClearedNotice] = useState(false);

  const handleClear = () => {
    onClearSession();
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  const getServiceIcon = (id: string) => {
    switch (id) {
      case 'local_rule_engine':
        return <Cpu className="w-4 h-4 text-emerald-400" />;
      case 'browser_speech':
        return <Mic className="w-4 h-4 text-emerald-400" />;
      case 'gemini_ai':
        return <Radio className="w-4 h-4 text-slate-500" />;
      case 'pinecone_rag':
        return <Database className="w-4 h-4 text-slate-500" />;
      case 'cloud_voice':
        return <Mic className="w-4 h-4 text-slate-500" />;
      case 'police_incident_export':
        return <FileCheck className="w-4 h-4 text-[#D4AF37]" />;
      case 'fraud_notification':
        return <Bell className="w-4 h-4 text-slate-500" />;
      default:
        return <Layers className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Layers className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {t.settings.title}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {t.settings.architectureDesc}
        </p>
      </div>

      {/* Privacy & Local Session Governance */}
      <div className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-6 shadow-xl space-y-5">
        <div className="flex items-center gap-2 text-white font-bold text-base font-mono">
          <Lock className="w-5 h-5 text-[#D4AF37]" />
          <h3>{t.settings.privacyTitle}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="p-3.5 rounded-xl bg-[#060B16] border border-[#16243E]">
            <span className="font-bold text-emerald-400 block mb-1">
              {language === 'ar' ? '1. عدم طلب أو تخزين الرموز السرية' : '1. Zero Credential Intake'}
            </span>
            <p className="text-slate-400 leading-relaxed">{t.settings.privacy1}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#060B16] border border-[#16243E]">
            <span className="font-bold text-emerald-400 block mb-1">
              {language === 'ar' ? '2. مشاركة خارجية محدودة' : '2. Limited External Sharing'}
            </span>
            <p className="text-slate-400 leading-relaxed">{t.settings.privacy2}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#060B16] border border-[#16243E]">
            <span className="font-bold text-emerald-400 block mb-1">
              {language === 'ar' ? '3. عدم الحفظ السحابي' : '3. No Cloud Persistence'}
            </span>
            <p className="text-slate-400 leading-relaxed">{t.settings.privacy3}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#060B16] border border-[#16243E]">
            <span className="font-bold text-emerald-400 block mb-1">
              {language === 'ar' ? '4. محو الجلسة الفوري' : '4. Instant Ephemeral Purge'}
            </span>
            <p className="text-slate-400 leading-relaxed">{t.settings.privacy4}</p>
          </div>
        </div>

        {/* Clear Session History Action */}
        <div className="pt-4 border-t border-[#16243E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-400 font-mono">
            <span>
              {language === 'ar' ? 'التقييمات المحفوظة في الجلسة:' : 'Assessments in current session:'}{' '}
            </span>
            <span className="tabular-nums text-slate-200 font-bold">
              {sessionCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {clearedNotice && (
              <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{t.settings.sessionClearedSuccess}</span>
              </span>
            )}
            <button
              onClick={handleClear}
              disabled={sessionCount === 0}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-300 bg-rose-950/40 hover:bg-rose-900/40 border border-rose-800/60 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.settings.clearSessionBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active scan path and preview integrations */}
      <div className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-bold text-base font-mono">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3>{t.settings.architectureTitle}</h3>
          </div>
          <span className="text-[11px] font-mono text-[#D4AF37] bg-[#D4AF37]/10 px-2.5 py-1 rounded-lg border border-[#D4AF37]/30">
            Hybrid Enterprise Architecture
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Live scan endpoint and local fallback */}
          <div className="p-4 rounded-xl bg-[#060B16] border border-emerald-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider font-mono">
                {language === 'ar' ? 'الفحص المباشر والاحتياطي المحلي' : 'Live Scan + Local Fallback'}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <h4 className="text-sm font-bold text-white mb-2">
              {language === 'ar'
                ? 'نقطة فحص n8n مع قواعد مدمجة عند تعذر الاتصال'
                : 'Configured n8n Scan Endpoint with Built-in Fallback'}
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{language === 'ar' ? 'تُرسل الرسائل إلى نقطة الفحص للحصول على نتيجة مباشرة.' : 'Scanned messages are sent to the endpoint for a live verdict.'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{language === 'ar' ? 'تُستخدم القواعد المدمجة فقط عند فشل طلب الشبكة.' : 'Built-in rules are used only when the network request fails.'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{language === 'ar' ? 'التعرّف على الصوت وتشغيله يعتمدان على المتصفح.' : 'Browser-native speech recognition and synthesis.'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{language === 'ar' ? 'تُجهّز مسودات البلاغات للمراجعة والتقديم اليدوي.' : 'Incident-report drafts are prepared for manual review and filing.'}</span>
              </li>
            </ul>
          </div>

          {/* Preview integrations */}
          <div className="p-4 rounded-xl bg-[#060B16] border border-[#16233B]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                {language === 'ar' ? 'تكاملات للمعاينة' : 'Preview Integrations'}
              </span>
              <span className="text-[10px] font-mono text-[#D4AF37] bg-[#D4AF37]/10 px-1.5 py-0.5 rounded border border-[#D4AF37]/30">
                {language === 'ar' ? 'معاينة' : 'Preview'}
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-300 mb-2">
              {language === 'ar'
                ? 'Pinecone RAG وحارس المكالمات'
                : 'Pinecone RAG & Call Guardian'}
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0" />
                <span>{language === 'ar' ? 'Pinecone RAG وحارس المكالمات غير متصلين حالياً.' : 'Pinecone RAG and Call Guardian are not connected yet.'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0" />
                <span>{language === 'ar' ? 'تحليلات الذكاء الاصطناعي السحابية غير مفعّلة.' : 'Cloud AI analysis is not enabled.'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0" />
                <span>{language === 'ar' ? 'نماذج الصوت السحابية غير مفعّلة.' : 'Cloud voice models are not enabled.'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0" />
                <span>{language === 'ar' ? 'الإرسال المباشر إلى بوابات eCrime غير متاح.' : 'Direct eCrime portal submission is not connected.'}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Service Registry Table */}
      <div className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-6 shadow-xl">
        <h3 className="text-sm sm:text-base font-bold text-white mb-1 flex items-center gap-2 font-mono">
          <span>{t.settings.servicesStatusTitle}</span>
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          {language === 'ar'
            ? 'سجل شفاف لحالة تكامل الخدمات — نوضح صراحة الخدمات النشطة والخدمات غير المتصلة عمداً.'
            : 'Transparent connectivity matrix clearly distinguishing active local components from planned cloud microservices.'}
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#182640] text-slate-400 font-mono">
                <th className="py-2.5 px-3 font-semibold">{language === 'ar' ? 'الخدمة' : 'Service Name'}</th>
                <th className="py-2.5 px-3 font-semibold">{language === 'ar' ? 'الجاهزية' : 'Readiness'}</th>
                <th className="py-2.5 px-3 font-semibold">{language === 'ar' ? 'حالة الاتصال' : 'Connectivity Status'}</th>
                <th className="py-2.5 px-3 font-semibold hidden md:table-cell">{language === 'ar' ? 'تفاصيل تقنية' : 'Technical Detail'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#142036]">
              {SYSTEM_SERVICES.map((service) => (
                <tr key={service.id} className="hover:bg-[#0E172B]/60 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      {getServiceIcon(service.id)}
                      <span className="font-semibold text-slate-200">
                        {service.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        service.readiness === 'available'
                          ? 'text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {service.readiness === 'available'
                        ? language === 'ar' ? 'متاح' : 'Available'
                        : language === 'ar' ? 'معاينة' : 'Preview'}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {service.status === 'active' ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        <CheckCircle className="w-3 h-3 text-emerald-400" />
                        <span>Active (Local)</span>
                      </span>
                    ) : service.status === 'fallback_ready' ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-sky-950 text-sky-300 border border-sky-800">
                        <CheckCircle className="w-3 h-3 text-sky-400" />
                        <span>Browser Native</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-[#111A2D] text-slate-400 border border-[#1F2F4D]">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                        <span>{language === 'ar' ? 'غير متصل · معاينة' : 'Not connected · Preview'}</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-400 hidden md:table-cell font-mono text-[11px]">
                    {service.technicalNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
