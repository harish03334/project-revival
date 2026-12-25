import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  HeartHandshake,
  AlertTriangle,
  Lock,
  Copy,
  Check,
  MessageSquare,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../localization/translations';

interface FamilySafetyProps {
  language: Language;
}

export const FamilySafety: React.FC<FamilySafetyProps> = ({ language }) => {
  const t = translations[language];
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const familyAlertTemplates = [
    {
      title: 'Family WhatsApp Warning: Fake Police / Central Bank Call',
      text: 'Family safety alert: If you receive any phone call claiming to be from Dubai Police, Abu Dhabi Police, or the Central Bank asking for an OTP or claiming an arrest warrant, HANG UP IMMEDIATELY. They never call to demand money or OTPs. Please call me first before doing anything.',
    },
    {
      title: 'Family Warning: Fake Emirates Post 12.50 AED SMS',
      text: 'Please be careful: There are fake SMS messages pretending to be from Emirates Post or Aramex saying a package has an unpaid customs fee of 12.50 AED. Do NOT click the link or enter your bank card. It steals your card details.',
    },
    {
      title: 'Emergency AI Voice Clone Verification Protocol',
      text: 'Family Security Rule: If someone calls claiming an urgent emergency or arrest involving any family member, always verify using our private family safe word before sending any money.',
    },
  ];

  const handleCopy = async (idx: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {language === 'ar' ? 'أمان العائلة وكبار السن' : 'Family Cyber-Safety & Vulnerability Protection'}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {language === 'ar'
            ? 'إرشادات قائمة على الموافقة والوعي المشترك لحماية أفراد العائلة وكبار السن من الاحتيال المالي.'
            : 'Consent-based protective guidance and alert preparation to shield elderly parents and family from fraud.'}
        </p>
      </div>

      {/* Consent & Privacy Notice */}
      <div className="p-4 rounded-2xl bg-[#091122] border border-[#1C2C48] text-xs text-slate-300 flex items-start gap-3 shadow-md">
        <HeartHandshake className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white block mb-0.5 font-mono">
            Consent-Based Cyber Protection Philosophy
          </span>
          <p className="text-slate-400 leading-relaxed">
            Kural Kavasam UAE rejects invasive spyware or non-consensual device tracking. True family safety is built on communication, pre-agreed verification codes, and financial guardrails.
          </p>
        </div>
      </div>

      {/* Recommended Protocols Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Protocol 1: Family Safe Word */}
        <div className="p-4 sm:p-6 rounded-2xl bg-[#091122] border border-[#192A48] space-y-2.5 shadow-lg">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <KeyRound className="w-4 h-4 text-[#D4AF37]" />
            <h4>Establish a Family "Safe Word"</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            AI voice cloning and deepfake caller tools can mimic family members in distress. Agree on an unguessable phrase known only within your household. If a caller cannot recite it, treat the call as a simulation.
          </p>
        </div>

        {/* Protocol 2: Elderly Parent Banking Guardrails */}
        <div className="p-4 sm:p-6 rounded-2xl bg-[#091122] border border-[#192A48] space-y-2.5 shadow-lg">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h4>Senior Resident Banking Guardrails</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Assist senior relatives with configuring daily online transfer limits, disabling international e-commerce on unused cards, and turning on biometric Face ID login.
          </p>
        </div>
      </div>

      {/* Pre-Prepared Family Alert Templates */}
      <div className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
          <span>Pre-Prepared Family WhatsApp Alert Broadcasts</span>
        </h3>
        <p className="text-xs text-slate-400">
          Copy and share these pre-formatted warnings in your family group chat when new scam waves emerge.
        </p>

        <div className="space-y-3">
          {familyAlertTemplates.map((template, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#060B16] border border-[#142036] space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-200">
                  {template.title}
                </span>
                <button
                  onClick={() => handleCopy(idx, template.text)}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#101A2E] hover:bg-[#162542] text-sky-300 rounded-lg border border-[#1E2E4E] transition-colors"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-300 font-mono leading-relaxed bg-[#040810] p-3 rounded-lg border border-[#121C30]">
                {template.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
