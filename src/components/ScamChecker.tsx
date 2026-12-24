import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  Sparkles,
  AlertTriangle,
  Lock,
  MessageSquare,
  PhoneCall,
  CreditCard,
  Briefcase,
  TrendingUp,
  RotateCcw,
} from 'lucide-react';
import { AssessmentResult, Language, PresetScenario } from '../types';
import { translations } from '../localization/translations';
import { assessScam, PRESET_SCENARIOS } from '../engine/scamRules';
import { AssessmentCard } from './AssessmentCard';

interface ScamCheckerProps {
  language: Language;
  onAssessmentCompleted: (assessment: AssessmentResult) => void;
  sessionAssessments: AssessmentResult[];
  onNavigateToReports?: () => void;
}

export const ScamChecker: React.FC<ScamCheckerProps> = ({
  language,
  onAssessmentCompleted,
  sessionAssessments,
  onNavigateToReports,
}) => {
  const t = translations[language];
  const [inputText, setInputText] = useState('');
  const [inputCategory, setInputCategory] = useState<'message' | 'call' | 'payment' | 'job' | 'crypto'>('message');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [currentResult, setCurrentResult] = useState<AssessmentResult | null>(null);

  // Live OTP / PIN sensitivity detector
  const hasLiveOtpOrCard =
    /\b\d{4,6}\b/.test(inputText) &&
    /\b(otp|pin|cvv|code|رمز|كود)\b/i.test(inputText);

  const handleAnalyze = (overrideText?: string) => {
    const textToScan = overrideText || inputText;
    if (!textToScan.trim()) return;

    const result = assessScam(textToScan, language);
    result.inputType = 'text';
    setCurrentResult(result);
    onAssessmentCompleted(result);
  };

  const handleSelectPreset = (scenario: PresetScenario) => {
    setInputText(scenario.text);
    handleAnalyze(scenario.text);
  };

  const filteredPresets =
    activeCategoryFilter === 'all'
      ? PRESET_SCENARIOS
      : PRESET_SCENARIOS.filter((p) => p.category === activeCategoryFilter);

  const inputPlaceholders = {
    message:
      language === 'ar'
        ? 'الصق الرسالة النصية أو رسالة واتساب المشبوهة هنا... مثلاً: "وصلتني رسالة من بريد الإمارات تطالب بدفع رسوم 12.50 درهم..."'
        : 'Paste suspicious SMS, email, or WhatsApp message here... e.g. "Emirates Post: Parcel #AE-948 held for unpaid duty of 12.50 AED..."',
    call:
      language === 'ar'
        ? 'صف المكالمة الهاتفية المشبوهة... مثلاً: "اتصل بي شخص زعم أنه من شرطة دبي أو مصرف الإمارات المركزي وقال إن حسابي مجمد وطلب رمز OTP..."'
        : 'Describe the suspicious phone conversation... e.g. "A caller claiming to represent Dubai Police / Central Bank said my account has fraud and demanded my 6-digit OTP..."',
    payment:
      language === 'ar'
        ? 'الصق رابط الدفع أو نص المطالبة المالية... مثلاً: "رابط دفع جمركي أو موقع شحن ينتهي بنطاق غير معتمد مثل .xyz..."'
        : 'Paste payment request or link URL... e.g. "Delivery clearance fee link leading to non-gov unverified domain..."',
    job:
      language === 'ar'
        ? 'تفاصيل عرض العمل أو التأشيرة... مثلاً: "عرض عمل عبر تليغرام براتب 1500 درهم يومياً لمشاهدة فيديوهات مع طلب إيداع رسوم مسبقة..."'
        : 'Job / visa offer details... e.g. "Work-from-home offering 1,500 AED/day for liking videos, requiring a 150 AED refundable registration fee..."',
    crypto:
      language === 'ar'
        ? 'تفاصيل المنصة الاستثمارية أو العملات المشفرة... مثلاً: "منصة تدعي أرباحاً مضمونة 40% أسبوعياً مع صور مسؤولين رسميين..."'
        : 'Investment offer... e.g. "Automated AI crypto trading bot promising 40% guaranteed weekly returns with zero risk..."',
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ShieldAlert className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {t.nav.checker}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {language === 'ar'
            ? 'فحص أمني متقدم للنصوص والمكالمات المشبوهة ومطابقات الاحتيال الإلكتروني الأكثر انتشاراً في دولة الإمارات.'
            : 'Deep heuristic security inspection for suspicious calls, messages, links, and financial demands targeting UAE residents.'}
        </p>
      </div>

      {/* Safety Notice Banner */}
      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-center gap-2.5">
        <Lock className="w-4 h-4 shrink-0 text-[#D4AF37]" />
        <span>
          {language === 'ar'
            ? 'ضمان أمني: النظام يعمل محلياً بالكامل. لا تدخل أبداً رمز التحقق الحي (OTP) أو أرقام بطاقتك السرية في أي موقع.'
            : 'Privacy Guarantee: 100% Client-Side Evaluation. Never enter active One-Time Passwords (OTPs) or card PINs anywhere online.'}
        </span>
      </div>

      {/* Live Warning if user inputs live OTP pattern */}
      {hasLiveOtpOrCard && (
        <div className="p-3.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-xs text-rose-300 flex items-center gap-2.5 animate-pulse">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>
            {language === 'ar'
              ? 'تحذير عاجل: يبدو أن النص يحتوي على كود تحقق أو أرقام سرية. لا تشارك هذا الرمز مع أي متصل أو موقع نهائياً!'
              : 'CRITICAL WARNING: This text appears to contain a verification code. UAE banks and police NEVER request your live OTP!'}
          </span>
        </div>
      )}

      {/* Main Inspection Workshop */}
      <div className="rounded-2xl bg-[#091122] border border-[#1C2C48] p-5 sm:p-7 shadow-xl space-y-5">
        {/* Input Format Selector Tabs */}
        <div>
          <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
            {language === 'ar' ? 'نوع المحتوى المراد فحصه:' : 'Threat Format Category:'}
          </label>
          <div className="flex flex-wrap gap-1.5 p-1 bg-[#060B16] rounded-xl border border-[#16243E]">
            <button
              onClick={() => setInputCategory('message')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                inputCategory === 'message'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'رسالة SMS / واتساب' : 'SMS / WhatsApp'}</span>
            </button>
            <button
              onClick={() => setInputCategory('call')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                inputCategory === 'call'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'مكالمة هاتفية' : 'Phone Call'}</span>
            </button>
            <button
              onClick={() => setInputCategory('payment')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                inputCategory === 'payment'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'رابط دفع / شحنة' : 'Payment Link / Delivery'}</span>
            </button>
            <button
              onClick={() => setInputCategory('job')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                inputCategory === 'job'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'عرض عمل / تأشيرة' : 'Job / Visa'}</span>
            </button>
            <button
              onClick={() => setInputCategory('crypto')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                inputCategory === 'crypto'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'استثمار / عملات' : 'Investment / Crypto'}</span>
            </button>
          </div>
        </div>

        {/* Text Area */}
        <div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={5}
            placeholder={inputPlaceholders[inputCategory]}
            className="w-full rounded-xl bg-[#060B16] border border-[#192A45] px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono transition-colors"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 font-mono">
            <span>
              {language === 'ar'
                ? 'محرك القواعد: محلي 100% · لا توجد مكالمات خارجية'
                : 'Engine: 100% Deterministic Local · Zero External Egress'}
            </span>
            <span className="tabular-nums">
              {inputText.length} {language === 'ar' ? 'حرف' : 'chars'}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#16233B]">
          <button
            onClick={() => {
              setInputText('');
              setCurrentResult(null);
            }}
            disabled={!inputText}
            className="px-3.5 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-[#0E172B] border border-[#1E2E4B] rounded-xl transition-colors disabled:opacity-40"
          >
            {t.hero.clearInput}
          </button>

          <button
            onClick={() => handleAnalyze()}
            disabled={!inputText.trim()}
            className={`flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold rounded-xl shadow-lg transition-all ${
              inputText.trim()
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-emerald-950/40 active:scale-98'
                : 'bg-[#101A2D] text-slate-600 border border-[#19273E] cursor-not-allowed'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>{t.hero.analyzeButton}</span>
          </button>
        </div>

        {/* Preloaded Scenarios Matrix */}
        <div className="pt-5 border-t border-[#16233B]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-2 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{t.hero.tryScenariosTitle}</span>
            </span>

            {/* Filter buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveCategoryFilter('all')}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                  activeCategoryFilter === 'all'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveCategoryFilter('delivery_customs')}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                  activeCategoryFilter === 'delivery_customs'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Delivery
              </button>
              <button
                onClick={() => setActiveCategoryFilter('bank_impersonation')}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                  activeCategoryFilter === 'bank_impersonation'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Bank
              </button>
              <button
                onClick={() => setActiveCategoryFilter('job_visa_fraud')}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                  activeCategoryFilter === 'job_visa_fraud'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Jobs
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredPresets.map((scenario) => (
              <button
                key={scenario.id}
                onClick={() => handleSelectPreset(scenario)}
                className="text-left p-3 rounded-xl bg-[#060B16] hover:bg-[#0F1B33] border border-[#15233B] hover:border-[#22365A] text-xs text-slate-300 hover:text-white transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-200 group-hover:text-emerald-300 truncate">
                    {scenario.title}
                  </span>
                  <span
                    className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.2 rounded ${
                      scenario.expectedRisk === 'high'
                        ? 'text-rose-400 bg-rose-950/60'
                        : 'text-emerald-400 bg-emerald-950/60'
                    }`}
                  >
                    {scenario.expectedRisk}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {scenario.text}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Assessment Result */}
      {currentResult && (
        <AssessmentCard
          assessment={currentResult}
          language={language}
          onReset={() => {
            setInputText('');
            setCurrentResult(null);
          }}
          onNavigateToReports={onNavigateToReports}
        />
      )}

      {/* Session History List */}
      {sessionAssessments.length > 0 && (
        <div className="rounded-2xl bg-[#091122] border border-[#1A2844] p-5 sm:p-6 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs sm:text-sm font-bold text-white font-mono uppercase tracking-wider">
              {t.history.title}
            </h3>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">
              {sessionAssessments.length} {t.history.itemCount}
            </span>
          </div>

          <div className="space-y-2">
            {sessionAssessments.slice(0, 5).map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentResult(item)}
                className="w-full text-left p-3 rounded-xl bg-[#060B16] hover:bg-[#0D182E] border border-[#142138] hover:border-[#1E3154] transition-all flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded ${
                        item.riskLevel === 'high'
                          ? 'bg-rose-950 text-rose-300'
                          : item.riskLevel === 'medium'
                          ? 'bg-amber-950 text-amber-300'
                          : 'bg-emerald-950 text-emerald-300'
                      }`}
                    >
                      {item.riskLevel}
                    </span>
                    <span className="text-xs font-semibold text-slate-200 group-hover:text-emerald-300 truncate">
                      {item.categoryLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1 italic font-mono">
                    &ldquo;{item.rawInput}&rdquo;
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-500 shrink-0">
                  {new Date(item.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
