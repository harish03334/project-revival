import React, { useState } from 'react';
import {
  FileText,
  Copy,
  Check,
  Download,
  ExternalLink,
  ShieldAlert,
  AlertTriangle,
  Building2,
  PhoneCall,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';
import { AssessmentResult, Language } from '../types';
import { translations } from '../localization/translations';
import { reportingService } from '../services/reportingService';
import { assessScam, PRESET_SCENARIOS } from '../engine/scamRules';

interface IncidentReportsProps {
  language: Language;
  sessionAssessments: AssessmentResult[];
  onGenerateSampleReport?: (assessment: AssessmentResult) => void;
}

export const IncidentReports: React.FC<IncidentReportsProps> = ({
  language,
  sessionAssessments,
  onGenerateSampleReport,
}) => {
  const t = translations[language];
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Generate templates for all session assessments
  const reports = sessionAssessments.map((assessment) => ({
    assessment,
    template: reportingService.generateLocalReportTemplate(assessment),
  }));

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Fallback
    }
  };

  const handleDownload = (filename: string, content: string) => {
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCreateSample = () => {
    // Generate sample report from preset
    const sample = assessScam(PRESET_SCENARIOS[0]!.text, language);
    if (onGenerateSampleReport) {
      onGenerateSampleReport(sample);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {t.reports.title}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {t.reports.subtitle}
        </p>
      </div>

      {/* Phase 1 Privacy & Reporting Notice */}
      <div className="p-4 rounded-xl bg-[#091122] border border-[#1C2C48] text-xs text-slate-300 flex items-start gap-3 shadow-md">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white block mb-0.5 font-mono">
            {t.reports.phaseNoticeTitle}
          </span>
          <p className="text-slate-400 leading-relaxed">
            {t.reports.phaseNoticeDesc}
          </p>
        </div>
      </div>

      {/* Submission Guidelines Strip */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-[#0C1528] to-[#0A1021] border border-[#1E2E4E] space-y-3">
        <h3 className="text-xs sm:text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#D4AF37]" />
          <span>{t.reports.howToFile}</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-300">
          <div className="p-3 rounded-xl bg-[#070D1B] border border-[#16233B]">
            <span className="font-bold text-emerald-400 block mb-1">
              1. Dubai Police (eCrime)
            </span>
            <p className="text-slate-400 leading-relaxed mb-2">
              {t.reports.stepDubai}
            </p>
            <a
              href="https://www.ecrime.ae"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 font-mono text-[11px]"
            >
              <span>Visit ecrime.ae</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="p-3 rounded-xl bg-[#070D1B] border border-[#16233B]">
            <span className="font-bold text-emerald-400 block mb-1">
              2. Abu Dhabi Police (Aman)
            </span>
            <p className="text-slate-400 leading-relaxed mb-2">
              {t.reports.stepAD}
            </p>
            <span className="text-amber-400 font-mono text-[11px]">
              Toll Free: 800 2626
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#070D1B] border border-[#16233B]">
            <span className="font-bold text-emerald-400 block mb-1">
              3. Banking & CBUAE
            </span>
            <p className="text-slate-400 leading-relaxed mb-2">
              {t.reports.stepBank}
            </p>
            <span className="text-amber-400 font-mono text-[11px]">
              CBUAE: 800-22823
            </span>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200 font-mono">
            {language === 'ar' ? 'مسودات البلاغات المرصودة' : 'Prepared Incident Drafts'}
          </h3>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {reports.length} {language === 'ar' ? 'بلاغات في الجلسة' : 'drafts in session'}
          </span>
        </div>

        {reports.length === 0 ? (
          <div className="rounded-2xl bg-[#091122] border border-[#19273E] p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#111C33] border border-[#213559] flex items-center justify-center mx-auto text-slate-400">
              <FileText className="w-6 h-6 text-slate-400" />
            </div>
            <h4 className="text-sm font-bold text-white">
              {t.reports.noReportsYet}
            </h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              {t.reports.noReportsDesc}
            </p>
            <button
              onClick={handleCreateSample}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-300 bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-800/60 rounded-xl transition-colors font-mono"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.reports.generateSample}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map(({ assessment, template }) => (
              <div
                key={assessment.id}
                className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-5 sm:p-6 shadow-xl space-y-4"
              >
                {/* Report Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#16233B]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-white font-mono">
                        REF: {assessment.id.toUpperCase()}
                      </span>
                      <span
                        className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded ${
                          assessment.riskLevel === 'high'
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}
                      >
                        {assessment.riskLevel.toUpperCase()} RISK
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-300">
                      {assessment.categoryLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handleCopy(
                          assessment.id,
                          template.formattedTextForPolicePortal
                        )
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#111D36] hover:bg-[#182A4C] text-sky-300 rounded-xl border border-[#213459] transition-colors"
                    >
                      {copiedId === assessment.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{t.assessment.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.reports.copyPoliceDraft}</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() =>
                        handleDownload(
                          `UAE-eCrime-Report-${assessment.id}.txt`,
                          template.formattedTextForPolicePortal
                        )
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#111D36] hover:bg-[#182A4C] text-slate-300 rounded-xl border border-[#213459] transition-colors"
                      title={t.reports.downloadText}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Suspect Identifiers Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs p-3.5 rounded-xl bg-[#060B16] border border-[#142036]">
                  <div>
                    <span className="text-slate-400 block font-mono text-[10px] uppercase">
                      Extracted Link / Website:
                    </span>
                    <span className="text-slate-200 font-mono break-all font-semibold">
                      {template.suspectDetails.extractedUrl || 'None detected in body'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-mono text-[10px] uppercase">
                      Extracted Phone / Sender:
                    </span>
                    <span className="text-slate-200 font-mono font-semibold">
                      {template.suspectDetails.extractedPhone || 'Not specified in body'}
                    </span>
                  </div>
                </div>

                {/* Formatted Text Box */}
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1.5 uppercase">
                    Official eCrime Copy Draft:
                  </label>
                  <pre className="p-3.5 rounded-xl bg-[#040810] border border-[#14223A] text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                    {template.formattedTextForPolicePortal}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
