import React, { useState } from 'react';
import {
  PhoneCall,
  PhoneOff,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Search,
  Sparkles,
  Info,
} from 'lucide-react';
import { AssessmentResult, Language } from '../types';
import { translations } from '../localization/translations';
import { assessScam } from '../engine/scamRules';
import { AssessmentCard } from './AssessmentCard';

interface CallScamAnalysisProps {
  language: Language;
  onAssessmentCompleted: (assessment: AssessmentResult) => void;
  onNavigateToReports?: () => void;
}

export const CallScamAnalysis: React.FC<CallScamAnalysisProps> = ({
  language,
  onAssessmentCompleted,
  onNavigateToReports,
}) => {
  const t = translations[language];
  const [callerPhone, setCallerPhone] = useState('');
  const [claimedEntity, setClaimedEntity] = useState('central_bank');
  const [callDescription, setCallDescription] = useState('');
  const [currentAssessment, setCurrentAssessment] = useState<AssessmentResult | null>(null);

  const sampleCallPresets = [
    {
      title: 'Dubai Police Digital Arrest Call',
      desc: 'The caller said they are Captain Ahmed from Dubai Police criminal investigation department. They said my Emirates ID is linked to an illegal money laundering syndicate in Al Barsha and told me a travel ban was issued. They demanded I verify my 6-digit bank OTP immediately to clear my name.',
    },
    {
      title: 'Central Bank / Anti-Fraud Transfer Alert',
      desc: 'A lady with a formal tone called from a mobile number saying she is from the Central Bank of the UAE fraud monitoring department. She claimed an unauthorized international wire transfer of 8,500 AED was initiated from my Emirates NBD account. She asked me to read out the verification code sent to my phone to cancel the transfer.',
    },
    {
      title: 'Emirates ID Expiry Immediate Blocking',
      desc: 'Caller said my Federal Authority for Identity (ICP) Emirates ID expired and all my bank accounts and phone SIM cards will be terminated within 2 hours unless I confirm my debit card details and PIN on the call.',
    },
  ];

  const handleAnalyze = (overrideDesc?: string) => {
    const textToScan = overrideDesc || callDescription;
    if (!textToScan.trim()) return;

    const combinedText = `Caller phone: ${callerPhone || 'Unknown'}. Claimed entity: ${claimedEntity}. Call description: ${textToScan}`;
    const result = assessScam(combinedText, language);
    result.inputType = 'voice';

    setCurrentAssessment(result);
    onAssessmentCompleted(result);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <PhoneCall className="w-6 h-6 text-[#D4AF37]" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {language === 'ar' ? 'تحليل المكالمات الهاتفية الاحتيالية' : 'Call Scam & Digital Arrest Analysis'}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {language === 'ar'
            ? 'فحص متخصص لكشف مكالمات انتحال صفة البنوك والشرطة والتهديد بالإيقاف أو الاستدعاء الأمني.'
            : 'Dedicated forensic analysis for phone calls impersonating UAE Police, Central Bank, or claiming digital arrest.'}
        </p>
      </div>

      {/* Critical Rule Callout */}
      <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-3">
        <PhoneOff className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white block mb-0.5 font-mono">
            {language === 'ar' ? 'القاعدة الذهبية في دولة الإمارات:' : 'Golden Rule in the UAE:'}
          </span>
          <p className="text-slate-300 leading-relaxed">
            {language === 'ar'
              ? 'شرطة دبي وشرطة أبوظبي ومصرف الإمارات المركزي لا يطلبون أبداً تحويل أموال أو مشاركة رمز OTP عبر الهاتف لتسوية القضايا. أي مكالمة تطلب ذلك هي احتيال 100%.'
              : 'UAE Police (Dubai/Abu Dhabi) and Central Bank NEVER request fund transfers, card PINs, or OTPs over phone calls to resolve legal cases. Any call demanding an OTP is 100% fraudulent.'}
          </p>
        </div>
      </div>

      {/* Input Workshop */}
      <div className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-6 shadow-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono font-semibold text-slate-400 mb-1.5 uppercase">
              Caller Number / Display ID:
            </label>
            <input
              type="text"
              value={callerPhone}
              onChange={(e) => setCallerPhone(e.target.value)}
              placeholder="e.g. 050-XXXXXXX or Private Number"
              className="w-full rounded-xl bg-[#060B16] border border-[#182845] px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold text-slate-400 mb-1.5 uppercase">
              Entity Caller Claimed to Represent:
            </label>
            <select
              value={claimedEntity}
              onChange={(e) => setClaimedEntity(e.target.value)}
              className="w-full rounded-xl bg-[#060B16] border border-[#182845] px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
            >
              <option value="dubai_police">Dubai Police / CID</option>
              <option value="abu_dhabi_police">Abu Dhabi Police / Aman</option>
              <option value="central_bank">Central Bank of UAE (CBUAE)</option>
              <option value="emirates_nbd">Emirates NBD / ADCB / FAB</option>
              <option value="icp_emirates_id">Federal Authority for Identity (ICP)</option>
              <option value="telecom">e& (Etisalat) / du Telecom</option>
              <option value="court">Public Prosecution / Court</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono font-semibold text-slate-400 mb-1.5 uppercase">
            What Did the Caller Say or Request?
          </label>
          <textarea
            value={callDescription}
            onChange={(e) => setCallDescription(e.target.value)}
            rows={4}
            placeholder="Describe the dialogue: Did they ask for an OTP, threaten immediate arrest, or claim your bank account has a pending transaction?"
            className="w-full rounded-xl bg-[#060B16] border border-[#182845] px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => {
              setCallDescription('');
              setCallerPhone('');
              setCurrentAssessment(null);
            }}
            className="px-3.5 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-[#0E172A] border border-[#1E2D48] rounded-xl transition-colors"
          >
            Clear Fields
          </button>

          <button
            onClick={() => handleAnalyze()}
            disabled={!callDescription.trim()}
            className="flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl shadow-lg disabled:opacity-40 transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Analyze Phone Call</span>
          </button>
        </div>

        {/* Sample Call Presets */}
        <div className="pt-4 border-t border-[#16233B]">
          <span className="text-xs font-bold font-mono text-slate-400 flex items-center gap-1.5 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Real UAE Caller Scenarios:</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {sampleCallPresets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCallDescription(preset.desc);
                  handleAnalyze(preset.desc);
                }}
                className="text-left p-3 rounded-xl bg-[#060B16] hover:bg-[#0D182E] border border-[#142036] hover:border-[#1E3254] text-xs transition-all group"
              >
                <span className="font-bold text-slate-200 group-hover:text-emerald-300 block mb-1">
                  {preset.title}
                </span>
                <p className="text-[11px] text-slate-500 line-clamp-2">
                  {preset.desc}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Assessment Output */}
      {currentAssessment && (
        <AssessmentCard
          assessment={currentAssessment}
          language={language}
          onReset={() => setCurrentAssessment(null)}
          onNavigateToReports={onNavigateToReports}
        />
      )}
    </div>
  );
};
