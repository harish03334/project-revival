import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  PhoneCall,
  Search,
  CheckCircle,
  ShieldAlert,
  Building,
} from 'lucide-react';
import { Language, KnowledgeArticle } from '../types';
import { translations } from '../localization/translations';
import {
  KNOWLEDGE_ARTICLES,
  VERIFIED_UAE_CHANNELS,
  VerifiedOfficialChannel,
} from '../data/knowledgeBase';

interface KnowledgeCentreProps {
  language: Language;
  initialArticleId?: string | null;
}

export const KnowledgeCentre: React.FC<KnowledgeCentreProps> = ({ language, initialArticleId }) => {
  const t = translations[language];
  const [selectedArticleId, setSelectedArticleId] = useState<string>(
    KNOWLEDGE_ARTICLES.find((a) => a.id === initialArticleId)?.id ?? KNOWLEDGE_ARTICLES[0]!.id
  );
  const [searchQuery, setSearchQuery] = useState('');

  const filteredArticles = KNOWLEDGE_ARTICLES.filter((article) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      article.title.toLowerCase().includes(q) ||
      article.summary.toLowerCase().includes(q) ||
      article.redFlags.some((f) => f.toLowerCase().includes(q))
    );
  });

  const activeArticle =
    KNOWLEDGE_ARTICLES.find((a) => a.id === selectedArticleId) ||
    KNOWLEDGE_ARTICLES[0]!;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {t.knowledge.title}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          {t.knowledge.subtitle}
        </p>
        <div
          data-testid="knowledge-status-badge"
          className="mt-3 inline-flex max-w-full items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#0C172E]/90 p-3 text-[10px] font-mono leading-relaxed text-[#F0D98A] sm:text-xs"
        >
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{t.hero.statusBadge}</span>
        </div>
      </div>

      {/* Emergency Action Checklist Strip */}
      <div className="rounded-2xl bg-gradient-to-r from-rose-950/40 via-[#0A1224] to-[#0A1021] border border-rose-500/30 p-4 sm:p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-3.5">
          <AlertTriangle className="w-5 h-5 text-rose-400" />
          <h3 className="text-sm sm:text-base font-bold text-white font-mono uppercase tracking-wide">
            {t.knowledge.emergencyChecklist}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="p-3 rounded-xl bg-[#070D1B]/80 border border-[#17253D] leading-relaxed">
            {t.knowledge.step1}
          </div>
          <div className="p-3 rounded-xl bg-[#070D1B]/80 border border-[#17253D] leading-relaxed">
            {t.knowledge.step2}
          </div>
          <div className="p-3 rounded-xl bg-[#070D1B]/80 border border-[#17253D] leading-relaxed">
            {t.knowledge.step3}
          </div>
          <div className="p-3 rounded-xl bg-[#070D1B]/80 border border-[#17253D] leading-relaxed">
            {t.knowledge.step4}
          </div>
        </div>
      </div>

      {/* Verified Official UAE Reporting Channels Grid */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{t.knowledge.officialReporting}</span>
          </h3>
          <span className="text-[11px] text-emerald-400 font-mono font-bold">
            {language === 'ar' ? 'معتمد رسمياً بالإمارات' : 'Verified UAE Channels'}
          </span>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          {t.knowledge.officialDisclaimer}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {VERIFIED_UAE_CHANNELS.map((ch) => (
            <div
              key={ch.id}
              className="p-4 rounded-2xl bg-[#091122] border border-[#182742] hover:border-[#22385D] transition-all flex flex-col justify-between shadow-lg"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="text-xs font-bold text-white leading-tight">
                    {language === 'ar' ? ch.entityAr : ch.entityEn}
                  </h4>
                  <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-1.5 py-0.5 rounded shrink-0">
                    Verified
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                  {language === 'ar' ? ch.purposeAr : ch.purposeEn}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[#142036] flex items-center justify-between text-xs">
                <span className="font-mono text-[#D4AF37] font-bold flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{ch.contact}</span>
                </span>
                <a
                  href={ch.portal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:text-sky-300 flex items-center gap-1 text-[11px] transition-colors"
                >
                  <span>{language === 'ar' ? 'البوابة' : 'Portal'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scam Knowledge Categories & Guides */}
      <div className="pt-4 border-t border-[#182640]">
        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200 mb-4 flex items-center gap-2 font-mono">
          <ShieldAlert className="w-4 h-4 text-[#D4AF37]" />
          <span>{t.knowledge.categoriesTitle}</span>
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Category Navigation */}
          <div className="space-y-1.5">
            {KNOWLEDGE_ARTICLES.map((article) => (
              <button
                key={article.id}
                onClick={() => setSelectedArticleId(article.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all text-xs font-semibold ${
                  selectedArticleId === article.id
                    ? 'bg-[#101C33] text-emerald-300 border-emerald-500/40 shadow-sm'
                    : 'bg-[#080F1E] text-slate-400 border-[#15233B] hover:bg-[#0D182E] hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{article.title}</span>
                  {selectedArticleId === article.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Right Column: Selected Guide Content */}
          <div className="lg:col-span-2 rounded-2xl bg-[#091122] border border-[#1C2C48] p-6 shadow-xl space-y-5">
            <div>
              <h3 className="text-lg font-bold text-white mb-1.5 tracking-tight">
                {activeArticle.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeArticle.summary}
              </p>
            </div>

            {/* Red Flags */}
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/30">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300 mb-2 flex items-center gap-1.5 font-mono">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t.knowledge.redFlags}</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {activeArticle.redFlags.map((flag, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-rose-400 font-bold shrink-0">•</span>
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Common Tactics */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
                {t.knowledge.tactics}
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {activeArticle.commonTactics.map((tactic, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#D4AF37] font-bold shrink-0">•</span>
                    <span>{tactic}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Safe Practices */}
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-900/30">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2 flex items-center gap-1.5 font-mono">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{t.knowledge.safeActions}</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {activeArticle.safePractices.map((practice, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold shrink-0">✓</span>
                    <span>{practice}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* UAE Specific Context Note */}
            <div className="text-xs text-slate-400 bg-[#060B16] p-3.5 rounded-xl border border-[#142036]">
              <span className="font-semibold text-[#D4AF37] block mb-0.5 font-mono">
                {language === 'ar' ? 'سياق الأنظمة في الدولة:' : 'UAE Regulatory Context:'}
              </span>
              <p className="leading-relaxed">{activeArticle.uaeSpecificNote}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
