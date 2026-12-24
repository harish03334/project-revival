import React, { useState } from 'react';
import {
  MessageSquare,
  AlertTriangle,
  Search,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { AssessmentResult, Language } from '../types';
import { translations } from '../localization/translations';
import { assessScam } from '../engine/scamRules';
import { AssessmentCard } from './AssessmentCard';

interface SmsMessageAnalysisProps {
  language: Language;
  onAssessmentCompleted: (assessment: AssessmentResult) => void;
  onNavigateToReports?: () => void;
}

export const SmsMessageAnalysis: React.FC<SmsMessageAnalysisProps> = ({
  language,
  onAssessmentCompleted,
  onNavigateToReports,
}) => {
  const t = translations[language];
  const [senderHeader, setSenderHeader] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [currentAssessment, setCurrentAssessment] = useState<AssessmentResult | null>(null);

  const sampleSmsPresets = [
    {
      title: 'Emirates Post 12.50 AED Customs Duty',
      header: '+44 7891 293842',
      body: 'Emirates Post: Your package #AE-98218 is pending delivery at the central sorting facility due to unpaid customs fee of 12.50 AED. Update your home delivery address and pay immediately at: http://emiratespost-service.xyz/ae to avoid return.',
    },
    {
      title: 'WhatsApp Daily Task Job Offer',
      header: '+1 (415) 892-1982',
      body: 'Greetings! We are recruiting remote part-time assistants in UAE. Earn 800 - 1800 AED daily by reviewing Google Map locations. No experience required. Daily payout to your UAE bank. Reply YES to connect with our Telegram coordinator.',
    },
    {
      title: 'Dubai Police Traffic Fine Discount Urgency',
      header: '055 918 2931',
      body: 'Dubai Police: You have an urgent outstanding traffic violation of 1,000 AED on vehicle plate #B-82918. A 50% discount applies if settled within 3 hours. Click to verify and settle: http://dubaipolice-fines-settle.vip/pay',
    },
  ];

  const handleAnalyze = (headerVal?: string, bodyVal?: string) => {
    const textHeader = headerVal !== undefined ? headerVal : senderHeader;
    const textBody = bodyVal !== undefined ? bodyVal : messageBody;
    if (!textBody.trim()) return;

    const fullScanText = `Sender Header: ${textHeader || 'Unknown'}. Message Content: ${textBody}`;
    const result = assessScam(fullScanText, language);
    result.inputType = 'text';

    setCurrentAssessment(result);
    onAssessmentCompleted(result);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <MessageSquare className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {language === 'ar' ? 'تحليل الرسائل النصية والواتساب' : 'SMS & Messaging Phishing Analysis'}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {language === 'ar'
            ? 'فحص رسائل SMS الوهمية المتعلقة بتوصيل الطرود، ورسوم الجمارك، وعروض العمل والمهام اليومية.'
            : 'Inspect suspicious delivery notifications, courier customs alerts, and unsolicited WhatsApp recruitments.'}
        </p>
      </div>

      {/* Input Workshop */}
      <div className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-6 shadow-xl space-y-4">
        <div>
          <label className="block text-xs font-mono font-semibold text-slate-400 mb-1.5 uppercase">
            Sender Header / Phone Number:
          </label>
          <input
            type="text"
            value={senderHeader}
            onChange={(e) => setSenderHeader(e.target.value)}
            placeholder="e.g. +44... / Unknown Mobile 05x / EmiratesPost"
            className="w-full rounded-xl bg-[#060B16] border border-[#182845] px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-mono font-semibold text-slate-400 mb-1.5 uppercase">
            Full SMS / WhatsApp Message Text:
          </label>
          <textarea
            value={messageBody}
            onChange={(e) => setMessageBody(e.target.value)}
            rows={4}
            placeholder="Paste the exact message text including any web links or tracking numbers..."
            className="w-full rounded-xl bg-[#060B16] border border-[#182845] px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => {
              setMessageBody('');
              setSenderHeader('');
              setCurrentAssessment(null);
            }}
            className="px-3.5 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-[#0E172A] border border-[#1E2D48] rounded-xl transition-colors"
          >
            Clear Fields
          </button>

          <button
            onClick={() => handleAnalyze()}
            disabled={!messageBody.trim()}
            className="flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl shadow-lg disabled:opacity-40 transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Analyze Message</span>
          </button>
        </div>

        {/* Preset Sample SMS */}
        <div className="pt-4 border-t border-[#16233B]">
          <span className="text-xs font-bold font-mono text-slate-400 flex items-center gap-1.5 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Frequent UAE SMS Phishing Campaigns:</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {sampleSmsPresets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSenderHeader(preset.header);
                  setMessageBody(preset.body);
                  handleAnalyze(preset.header, preset.body);
                }}
                className="text-left p-3 rounded-xl bg-[#060B16] hover:bg-[#0D182E] border border-[#142036] hover:border-[#1E3254] text-xs transition-all group"
              >
                <span className="font-bold text-slate-200 group-hover:text-emerald-300 block mb-1">
                  {preset.title}
                </span>
                <p className="text-[11px] text-slate-500 line-clamp-2">
                  {preset.body}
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
