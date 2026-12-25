import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  AlertOctagon,
  Volume2,
  VolumeX,
  Copy,
  Check,
  FileText,
  ShieldAlert,
  Info,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { AssessmentResult, Language } from '../types';
import { translations } from '../localization/translations';
import { speechService } from '../services/speechService';
import { reportingService } from '../services/reportingService';

interface AssessmentCardProps {
  assessment: AssessmentResult;
  language: Language;
  onReset?: () => void;
  onNavigateToReports?: (() => void) | undefined;
}

export const AssessmentCard: React.FC<AssessmentCardProps> = ({
  assessment,
  language,
  onReset,
  onNavigateToReports,
}) => {
  const t = translations[language];
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [showPoliceDraft, setShowPoliceDraft] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  // Audio Speech Readout
  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      speechService.stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      const summaryText =
        language === 'ar'
          ? `تقييم الأمان: ${
              assessment.riskLevel === 'high'
                ? 'تحذير خطر احتيال مرتفع'
                : assessment.riskLevel === 'medium'
                ? 'خطر متوسط'
                : 'مستوى اشتباه منخفض'
            }. التصنيف: ${assessment.categoryLabel}. الإجراء العاجل الموصى به: ${
              assessment.safeNextSteps[0] || 'التحقق عبر القنوات الرسمية'
            }.`
          : `Cyber Safety Alert: ${assessment.riskLevel.toUpperCase()} Risk. Threat Type: ${
              assessment.categoryLabel
            }. Top recommended action: ${
              assessment.safeNextSteps[0] || 'Verify with official UAE authorities'
            }.`;

      setIsPlayingAudio(true);
      speechService.speak(
        summaryText,
        language,
        () => setIsPlayingAudio(true),
        () => setIsPlayingAudio(false)
      );
    }
  };

  const handleCopySummary = async () => {
    const text = `
[${t.appName} - Scam Risk Assessment]
Risk Level: ${assessment.riskLevel.toUpperCase()}
Category: ${assessment.categoryLabel}
Engine: ${assessment.engineVersion} (Deterministic Local Rules)

Detected Indicators:
${assessment.detectedIndicators.map((ind) => `- ${ind.title}: ${ind.detail}`).join('\n')}

Safe Actions:
${assessment.safeNextSteps.map((step, i) => `${i + 1}. ${step}`).join('\n')}

Notice: ${assessment.disclaimer}
    `.trim();

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Fallback
    }
  };

  const policeDraft = reportingService.generateLocalReportTemplate(assessment);

  const handleCopyPoliceDraft = async () => {
    try {
      await navigator.clipboard.writeText(policeDraft.formattedTextForPolicePortal);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2500);
    } catch {
      // Fallback
    }
  };

  // Badge & Color Configuration
  const riskConfig = {
    high: {
      badgeBg: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
      cardBorder: 'border-rose-500/40',
      icon: <AlertOctagon className="w-5 h-5 text-rose-400" />,
      label: t.assessment.riskLevels.high,
      barColor: 'bg-rose-500',
    },
    medium: {
      badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      cardBorder: 'border-amber-500/40',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
      label: t.assessment.riskLevels.medium,
      barColor: 'bg-amber-500',
    },
    low: {
      badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      cardBorder: 'border-emerald-500/40',
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />,
      label: t.assessment.riskLevels.low,
      barColor: 'bg-emerald-500',
    },
  }[assessment.riskLevel];

  return (
    <div
      className={`rounded-2xl bg-[#091122] border ${riskConfig.cardBorder} p-4 sm:p-6 shadow-2xl transition-all`}
    >
      {/* Top Bar: Risk Level & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1A2844]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#0F1C36] border border-[#23355A]">
            {riskConfig.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                {t.assessment.title}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-[10px] font-mono text-[#D4AF37] bg-[#D4AF37]/10 px-2 py-0.5 rounded border border-[#D4AF37]/30">
                {t.assessment.engineTag}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white mt-0.5 tracking-tight">
              {riskConfig.label}
            </h3>
          </div>
        </div>

        {/* Readout & Copy Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={handleToggleAudio}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              isPlayingAudio
                ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                : 'bg-[#101A2E] text-slate-200 border-[#233658] hover:bg-[#162440]'
            }`}
            title={isPlayingAudio ? t.voice.stopAudio : t.voice.readAloud}
          >
            {isPlayingAudio ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>{t.voice.stopAudio}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#D4AF37]" />
                <span>{t.voice.readAloud}</span>
              </>
            )}
          </button>

          <button
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#101A2E] text-slate-200 border border-[#233658] hover:bg-[#162440] rounded-xl transition-colors"
          >
            {copiedSummary ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">{t.assessment.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-400" />
                <span>{t.assessment.copySummary}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Identified Category & Threat Meter */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-[#070D1B] border border-[#16233B]">
        <div className="md:col-span-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1 font-mono">
            {t.assessment.category}
          </span>
          <p className="text-base font-bold text-white tracking-tight">
            {assessment.categoryLabel}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium font-mono text-[11px]">
              {language === 'ar' ? 'مؤشر نمط التهديد' : 'Threat Signature Score'}
            </span>
            <span className="font-mono tabular-nums text-slate-200 font-bold">
              {assessment.riskScore}/100
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#121B2F] overflow-hidden">
            <div
              className={`h-full ${riskConfig.barColor} transition-all duration-500`}
              style={{ width: `${assessment.riskScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* Analyzed Text Snippet Preview */}
      <div className="mt-4 p-3.5 rounded-xl bg-[#060B16] border border-[#142036]">
        <span className="text-[11px] font-mono text-slate-400 block mb-1">
          {language === 'ar' ? 'نص المحتوى المفحوص:' : 'Analyzed Input Text:'}
        </span>
        <p className="text-xs sm:text-sm text-slate-300 italic font-mono line-clamp-3 leading-relaxed">
          &ldquo;{assessment.rawInput}&rdquo;
        </p>
      </div>

      {/* Detected Warning Indicators */}
      <div className="mt-6">
        <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200 mb-3 flex items-center gap-2 font-mono">
          <ShieldAlert className="w-4 h-4 text-[#D4AF37]" />
          <span>{t.assessment.indicatorsHeader}</span>
          <span className="text-xs text-slate-500">
            ({assessment.detectedIndicators.length})
          </span>
        </h4>

        {assessment.detectedIndicators.length === 0 ? (
          <div className="p-3.5 rounded-xl bg-[#0B1426] border border-[#1C2C4A] text-xs text-slate-400">
            {language === 'ar'
              ? 'لم يتم رصد أنماط احتيال صريحة مثل طلبات OTP أو روابط دفع مشبوهة في هذا النص.'
              : 'No critical pattern matches (such as OTP requests, suspicious links, or bank spoofing) were detected in this text.'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {assessment.detectedIndicators.map((ind) => (
              <div
                key={ind.id}
                className="p-3.5 rounded-xl bg-[#0C1528] border border-[#1D2F50]"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                      ind.severity === 'high'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}
                  >
                    {ind.severity === 'high'
                      ? language === 'ar'
                        ? 'حرج'
                        : 'Critical'
                      : language === 'ar'
                      ? 'متوسط'
                      : 'Moderate'}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-white">
                    {ind.title}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {ind.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Why These Indicators Matter */}
      <div className="mt-6 p-4 rounded-xl bg-[#081020] border border-[#16233B]">
        <h4 className="text-xs sm:text-sm font-bold text-slate-200 mb-1.5 flex items-center gap-2 font-mono">
          <Info className="w-4 h-4 text-sky-400" />
          <span>{t.assessment.whyMattersHeader}</span>
        </h4>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {assessment.whyItMatters}
        </p>
      </div>

      {/* Safe Next Steps */}
      <div className="mt-6">
        <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200 mb-3 flex items-center gap-2 font-mono">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{t.assessment.safeStepsHeader}</span>
        </h4>
        <div className="space-y-2">
          {assessment.safeNextSteps.map((step, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 p-3 rounded-xl bg-[#0C162A] border border-[#192742] text-xs sm:text-sm text-slate-200"
            >
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Information Needed */}
      {assessment.additionalInfoNeeded.length > 0 && (
        <div className="mt-5 p-3.5 rounded-xl bg-[#070D1B] border border-[#162238] text-xs">
          <span className="font-semibold text-slate-300 block mb-1.5 font-mono">
            {t.assessment.additionalInfoHeader}:
          </span>
          <ul className="list-disc list-inside space-y-1 text-slate-400">
            {assessment.additionalInfoNeeded.map((info, idx) => (
              <li key={idx}>{info}</li>
            ))}
          </ul>
        </div>
      )}

      {/* UAE Regulatory Context */}
      <div className="mt-4 text-xs text-slate-400 bg-emerald-950/20 border border-emerald-900/30 p-3.5 rounded-xl">
        <span className="font-semibold text-emerald-300 block mb-1 font-mono">
          {t.assessment.uaeContext}:
        </span>
        <p className="leading-relaxed">{assessment.uaeContextNote}</p>
      </div>

      {/* Action Strip: eCrime Report Draft & Re-check */}
      <div className="mt-6 pt-5 border-t border-[#182640] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPoliceDraft(!showPoliceDraft)}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-200 bg-[#101B30] hover:bg-[#162644] border border-[#21355A] rounded-xl transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-sky-400" />
            <span>
              {showPoliceDraft
                ? language === 'ar'
                  ? 'إخفاء مسودة البلاغ'
                  : 'Hide eCrime Draft'
                : language === 'ar'
                ? 'عرض مسودة البلاغ الرسمي'
                : 'View Official eCrime Draft'}
            </span>
          </button>

          {onNavigateToReports && (
            <button
              onClick={onNavigateToReports}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-300 bg-amber-950/30 hover:bg-amber-900/30 border border-amber-800/40 rounded-xl transition-colors"
            >
              <span>{language === 'ar' ? 'سجل البلاغات' : 'Go to Incident Reports'}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          )}
        </div>

        {onReset && (
          <button
            onClick={onReset}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors"
          >
            {t.assessment.evaluateAnother}
          </button>
        )}
      </div>

      {/* Police Report Draft Accordion Box */}
      {showPoliceDraft && (
        <div className="mt-4 p-4 rounded-xl bg-[#060B16] border border-[#1E2E4B]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-200 font-mono">
              {language === 'ar'
                ? 'مسودة مهيأة للنسخ المباشر في منصة eCrime (شرطة دبي أو أمان أبوظبي):'
                : 'Formatted Incident Summary (Ready for Dubai Police eCrime / Abu Dhabi Aman):'}
            </span>
            <button
              onClick={handleCopyPoliceDraft}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#111C33] hover:bg-[#182848] text-sky-300 rounded-lg border border-[#23355A] transition-colors"
            >
              {copiedDraft ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.assessment.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'نسخ المسودة' : 'Copy Draft'}</span>
                </>
              )}
            </button>
          </div>
          <pre className="text-[11px] font-mono text-slate-300 bg-[#040810] p-3 rounded-lg border border-[#15233B] overflow-x-auto whitespace-pre-wrap leading-relaxed">
            {policeDraft.formattedTextForPolicePortal}
          </pre>
        </div>
      )}

      {/* Disclaimer */}
      <p className="mt-5 text-[10px] text-slate-500 leading-normal border-t border-[#142138] pt-3 font-mono">
        {assessment.disclaimer}
      </p>
    </div>
  );
};
