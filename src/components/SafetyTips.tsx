import React, { useState } from 'react';
import {
  Lightbulb,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ChevronDown,
  ChevronUp,
  FileCheck,
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../localization/translations';

interface SafetyTipsProps {
  language: Language;
}

export const SafetyTips: React.FC<SafetyTipsProps> = ({ language }) => {
  const t = translations[language];
  const [openCardIndex, setOpenCardIndex] = useState<number | null>(0);

  const tipsList = [
    {
      title: '1. The Central Bank Golden Rule on OTPs',
      subtitle: 'Never disclose a one-time password over phone, SMS, or WhatsApp.',
      detail:
        'Every genuine UAE bank strictly states: "We will NEVER ask for your OTP". If a caller claiming to be from your bank or Dubai Police asks for your verification code to "cancel a transaction", they are lying. The code is what authorizes the fraudulent transaction.',
    },
    {
      title: '2. The 12.50 AED Delivery Phishing Formula',
      subtitle: 'Why scammers demand tiny fees for courier deliveries.',
      detail:
        'Scammers ask for small amounts (between 10 AED and 25 AED) because victims consider it negligible and click without scrutiny. Once you enter your card details on the fake portal, they capture your card number, CVV, and expiry to register digital wallets for unauthorized large charges.',
    },
    {
      title: '3. Digital Arrest & Police Extortion Calls',
      subtitle: 'Understanding high-pressure authority impersonation tactics.',
      detail:
        'Scammers use threatening legal jargon, fake case numbers, and urgent deadlines (e.g. "within 2 hours") to create panic. UAE police departments NEVER demand immediate money transfers over the phone or resolve criminal investigations through wire transfers.',
    },
    {
      title: '4. WhatsApp & Telegram "Daily Task" Employment Scams',
      subtitle: 'Why "Earn 1,500 AED/day by liking videos" is dangerous.',
      detail:
        'These are advance-fee and money-mule operations. They may send you a tiny initial payout (50 AED) to gain your trust, then demand thousands of dirhams for "VIP tasks", or use your bank account to launder illicit funds from other fraud victims.',
    },
    {
      title: '5. Verifying Official UAE Government Websites',
      subtitle: 'Always look for authorized .gov.ae and .ae roots.',
      detail:
        'Official government portals and police platforms in the UAE operate exclusively on .gov.ae domains (e.g. ecrime.ae, adpolice.gov.ae, cbuae.gov.ae). Fraudulent links typically use cheap generic TLDs like .xyz, .top, .vip, or .live.',
    },
    {
      title: '6. Guarding Your Emirates ID Information',
      subtitle: 'Protecting your national identity document from identity theft.',
      detail:
        'Never send high-resolution photos of your Emirates ID to unverified recruiters on social media. For official transactions, verify requests through the official UAE PASS app rather than third-party links.',
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Lightbulb className="w-6 h-6 text-[#D4AF37]" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {language === 'ar' ? 'إرشادات ونصائح الأمان السيبراني' : 'UAE Cyber Safety Guidelines & Threat Defense'}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {language === 'ar'
            ? 'دليل عملي شامل للبقاء آمناً من أحدث أساليب الهندسة الاجتماعية والاحتيال المالي في الدولة.'
            : 'Core principles and awareness rules to defeat social engineering tactics across the Emirates.'}
        </p>
      </div>

      {/* Accordion of Cyber Safety Rules */}
      <div className="space-y-3">
        {tipsList.map((tip, idx) => {
          const isOpen = openCardIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl bg-[#091122] border border-[#1C2C48] overflow-hidden shadow-lg transition-colors"
            >
              <button
                onClick={() => setOpenCardIndex(isOpen ? null : idx)}
                className="w-full p-4 sm:p-6 text-left flex items-center justify-between gap-4 focus:outline-none"
              >
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white tracking-tight">
                    {tip.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {tip.subtitle}
                  </p>
                </div>
                <div className="p-1.5 rounded-lg bg-[#0E182E] text-slate-400">
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#D4AF37]" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-[#142036] bg-[#060B16]">
                  {tip.detail}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
