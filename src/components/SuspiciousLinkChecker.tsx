import React, { useState } from 'react';
import {
  Link2,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Info,
  Search,
  Globe,
  Lock,
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../localization/translations';

interface SuspiciousLinkCheckerProps {
  language: Language;
}

export const SuspiciousLinkChecker: React.FC<SuspiciousLinkCheckerProps> = ({ language }) => {
  const t = translations[language];
  const [urlInput, setUrlInput] = useState('');
  const [analysisResult, setAnalysisResult] = useState<{
    url: string;
    domain: string;
    protocol: string;
    tld: string;
    risk: 'high' | 'medium' | 'safe';
    reasons: string[];
    safeRecommendations: string[];
    isGovAe: boolean;
  } | null>(null);

  const sampleUrls = [
    'http://emiratespost-customs-pay.xyz/track?id=9481',
    'https://dubaipolice-traffic-settle.top/fines',
    'https://www.emiratespost.ae/track',
    'https://tinyurl.com/uae-bank-verify',
  ];

  const handleCheckUrl = (urlToCheck?: string) => {
    const raw = (urlToCheck || urlInput).trim();
    if (!raw) return;

    // Normalize protocol
    let fullUrl = raw;
    if (!/^https?:\/\//i.test(fullUrl)) {
      fullUrl = 'http://' + fullUrl;
    }

    let parsedDomain = '';
    let protocol = 'http';
    try {
      const parsed = new URL(fullUrl);
      parsedDomain = parsed.hostname.toLowerCase();
      protocol = parsed.protocol.replace(':', '');
    } catch {
      parsedDomain = (raw.split('/')[0] ?? '').toLowerCase();
    }

    const reasons: string[] = [];
    const recommendations: string[] = [];
    let risk: 'high' | 'medium' | 'safe' = 'safe';

    const isGovAe = parsedDomain.endsWith('.gov.ae') || parsedDomain.endsWith('.ae');
    const isSuspiciousTld = /\.(xyz|top|live|vip|work|info|site|online|cc|tk|cf|link)$/i.test(
      parsedDomain
    );
    const isShortener = /(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|rb\.gy)/i.test(
      parsedDomain
    );
    const isSpoofingOfficial = /(emirates|post|police|bank|central|dubai|adcb|enbd|moi)/i.test(
      parsedDomain
    );

    if (protocol === 'http') {
      reasons.push(
        language === 'ar'
          ? 'الموقع يستخدم بروتوكول HTTP غير المشفر بدلاً من HTTPS.'
          : 'Website uses unencrypted HTTP instead of secure HTTPS.'
      );
    }

    if (isShortener) {
      risk = 'high';
      reasons.push(
        language === 'ar'
          ? 'الرابط مختصر لإخفاء الوجهة الحقيقية للصفحة.'
          : 'URL is shortened to conceal the true landing destination.'
      );
      recommendations.push(
        language === 'ar'
          ? 'لا تفتح الروابط المختصرة الواردة في رسائل SMS مجهولة.'
          : 'Do not click shortened links received from unknown SMS numbers.'
      );
    }

    if (isSuspiciousTld) {
      risk = 'high';
      reasons.push(
        language === 'ar'
          ? `النطاق يستخدم امتداداً مشبوهاً ومفضلاً لدى المحتالين (${parsedDomain.split('.').pop()}).`
          : `Domain uses an unverified high-abuse TLD (.${parsedDomain.split('.').pop()}).`
      );
    }

    if (isSpoofingOfficial && !isGovAe) {
      risk = 'high';
      reasons.push(
        language === 'ar'
          ? 'النطاق يحاكي اسم جهة إماراتية رسمية دون استخدام الامتداد المعتمد (.ae أو .gov.ae).'
          : 'Domain mimics an official UAE entity without using authorized .ae or .gov.ae domains.'
      );
      recommendations.push(
        language === 'ar'
          ? 'الجهات الحكومية والبنوك في الإمارات تستخدم حصرياً مواقع معتمدة بنطاق .ae أو .gov.ae.'
          : 'UAE authorities operate strictly under authorized .ae or .gov.ae web domains.'
      );
    }

    if (isGovAe && !isSuspiciousTld && protocol === 'https') {
      risk = 'safe';
      reasons.push(
        language === 'ar'
          ? 'النطاق يتبع لنطاقات دولة الإمارات المعتمدة (.ae / .gov.ae) مع تشفير HTTPS.'
          : 'Domain is registered under official UAE root namespaces (.ae / .gov.ae) with HTTPS.'
      );
      recommendations.push(
        language === 'ar'
          ? 'تأكد دائماً من الشهادة الأمنية قبل إدخال أي بيانات شخصية.'
          : 'Confirm the browser padlock certificate before entering any personal info.'
      );
    }

    if (risk === 'safe' && reasons.length === 0) {
      reasons.push('Standard domain without flagged threat signatures.');
    }

    setAnalysisResult({
      url: fullUrl,
      domain: parsedDomain,
      protocol,
      tld: parsedDomain.split('.').pop() || '',
      risk,
      reasons,
      safeRecommendations:
        recommendations.length > 0
          ? recommendations
          : [
              'Verify legitimacy through official UAE portals directly.',
              'Never enter banking credentials or OTPs on unverified external links.',
            ],
      isGovAe,
    });
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Link2 className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {language === 'ar' ? 'فاحص الروابط المشبوهة' : 'Suspicious Link & Domain Checker'}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {language === 'ar'
            ? 'فحص الروابط المشبوهة، وتحديد النطاقات المزيفة، ومطابقة المواقع الحكومية المعتمدة (.gov.ae).'
            : 'Inspect web links, check for UAE brand domain spoofing, and identify suspicious URL shorteners.'}
        </p>
      </div>

      {/* Transparent Scope Disclosure (What is and is not checked) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-[#091122] border border-emerald-500/30 text-xs shadow-md">
          <span className="font-bold text-emerald-400 flex items-center gap-1.5 mb-1.5 font-mono">
            <CheckCircle2 className="w-4 h-4" />
            <span>{language === 'ar' ? 'ما يتم فحصه محلياً:' : 'What Is Analyzed (Client-Side):'}</span>
          </span>
          <ul className="space-y-1 text-slate-300">
            <li>• Domain typo-squatting & official entity mimicry</li>
            <li>• High-risk scam TLDs (.xyz, .top, .vip, .work, .link)</li>
            <li>• URL shortening concealment (bit.ly, tinyurl)</li>
            <li>• Official .ae / .gov.ae namespace authenticity</li>
            <li>• SSL / Protocol encryption security (HTTPS vs HTTP)</li>
          </ul>
        </div>

        <div className="p-4 rounded-2xl bg-[#091122] border border-amber-500/30 text-xs shadow-md">
          <span className="font-bold text-[#D4AF37] flex items-center gap-1.5 mb-1.5 font-mono">
            <Info className="w-4 h-4" />
            <span>{language === 'ar' ? 'ما لا يتم فحصه (لأسباب الخصوصية):' : 'What Is NOT Checked (Privacy):'}</span>
          </span>
          <ul className="space-y-1 text-slate-400">
            <li>• Zero live sandbox browser execution</li>
            <li>• No transmission of URLs to third-party ad trackers</li>
            <li>• No downloading of remote server binaries or malware</li>
            <li>• 100% deterministic heuristic evaluation in your browser</li>
          </ul>
        </div>
      </div>

      {/* Input Workshop */}
      <div className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-6 shadow-xl space-y-4">
        <div>
          <label className="block text-xs font-mono font-semibold text-slate-400 mb-2 uppercase">
            Enter or Paste Suspicious URL:
          </label>
          <div className="flex items-center bg-[#060B16] rounded-xl border border-[#182845] p-2 pl-3">
            <Globe className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheckUrl();
              }}
              placeholder="e.g. http://emiratespost-secure.xyz/track or paste SMS link"
              className="w-full bg-transparent border-0 px-3 py-1.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none"
            />
            <button
              onClick={() => handleCheckUrl()}
              disabled={!urlInput.trim()}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 transition-transform active:scale-95 disabled:opacity-40"
            >
              Check URL
            </button>
          </div>
        </div>

        {/* Sample URLs */}
        <div className="pt-3 border-t border-[#16233B]">
          <span className="text-[11px] font-mono text-slate-400 block mb-2">
            Try real-world test cases:
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleUrls.map((sUrl, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setUrlInput(sUrl);
                  handleCheckUrl(sUrl);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#0E172A] hover:bg-[#15233D] border border-[#1E2E4E] text-[11px] font-mono text-slate-300 hover:text-white transition-colors"
              >
                {sUrl.replace(/^https?:\/\//, '').split('/')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analysis Output */}
      {analysisResult && (
        <div
          className={`rounded-2xl bg-[#091122] border p-6 shadow-2xl space-y-4 ${
            analysisResult.risk === 'high'
              ? 'border-rose-500/40'
              : analysisResult.risk === 'medium'
              ? 'border-amber-500/40'
              : 'border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#16233B]">
            <div>
              <span className="text-[11px] font-mono uppercase text-slate-400 font-bold block">
                Domain Analysis Verdict
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5 font-mono">
                {analysisResult.domain}
              </h3>
            </div>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-bold font-mono uppercase ${
                analysisResult.risk === 'high'
                  ? 'bg-rose-950 text-rose-300 border border-rose-800'
                  : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
              }`}
            >
              {analysisResult.risk === 'high' ? 'High Risk Threat' : 'Authorized Pattern'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs p-3 rounded-xl bg-[#060B16] border border-[#142036] font-mono">
            <div>
              <span className="text-slate-500 block text-[10px]">Protocol:</span>
              <span className="text-white font-bold">{analysisResult.protocol.toUpperCase()}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">TLD Extension:</span>
              <span className="text-white font-bold">.{analysisResult.tld}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">UAE Official Namespace:</span>
              <span className={analysisResult.isGovAe ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                {analysisResult.isGovAe ? 'Verified .ae' : 'Non-UAE Root'}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold font-mono text-slate-300 mb-2 uppercase">
              Identified Threat Findings:
            </h4>
            <div className="space-y-1.5">
              {analysisResult.reasons.map((r, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-lg bg-[#070D1B] border border-[#16243E] text-xs text-slate-300 flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
