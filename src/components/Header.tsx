import React from 'react';
import {
  Globe,
  Bell,
  Home,
  Shield,
  BookOpen,
  FileText,
  Lock,
  ChevronDown,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, NavigationTab } from '../types';
import { translations } from '../localization/translations';
import { FalconShieldLogo, UaeGeometricPattern } from './common/UaeVisuals';

interface HeaderProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  onOpenMobileMenu: () => void;
  unreadAlerts: number;
  onOpenTimeline: () => void;
  autoVoice: boolean;
  onToggleAutoVoice: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  language,
  setLanguage,
  onOpenMobileMenu,
  unreadAlerts,
  onOpenTimeline,
  autoVoice,
  onToggleAutoVoice,
}) => {
  const t = translations[language];

  // Exactly 5 top navigation tabs matching Image 1 in exact order
  const topTabs: Array<{ id: NavigationTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'assistant',
      label: t.nav.assistant,
      icon: <Home className="w-4 h-4" />,
    },
    {
      id: 'checker',
      label: t.nav.checker,
      icon: <Shield className="w-4 h-4" />,
    },
    {
      id: 'knowledge',
      label: t.nav.knowledgeCentre,
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'reports',
      label: t.nav.reports,
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: 'privacy',
      label: t.nav.privacy,
      icon: <Lock className="w-4 h-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#070D1B]/95 backdrop-blur-md border-b border-[#1A253D] px-4 sm:px-6 lg:px-8 py-3.5 relative overflow-hidden">
      {/* UAE geometric decorative pattern in corners matching Image 1 */}
      <div className="absolute top-0 right-0 w-72 h-36 translate-x-12 -translate-y-8 pointer-events-none opacity-20">
        <UaeGeometricPattern className="w-full h-full" opacity={0.35} />
      </div>

      <div className="max-w-[1740px] mx-auto flex flex-wrap min-[1400px]:flex-nowrap items-center justify-between gap-x-6 gap-y-3 relative z-10">
        {/* Left: Gold Falcon Shield Logo & Branding (Matching Image 1) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setCurrentTab('assistant')}
            className="flex items-center gap-3 text-left rtl:text-right focus:outline-none group"
          >
            <FalconShieldLogo className="w-10 h-10 group-hover:scale-105 transition-transform" />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 leading-tight">
                <span className="text-base sm:text-lg font-black tracking-tight text-white font-sans uppercase">
                  {language === 'ar' ? 'كورال كافاسام' : 'KURAL KAVASAM'}
                </span>
                <span className="text-base sm:text-lg font-black text-[#D4AF37] font-mono">
                  UAE
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium tracking-wide">
                {language === 'ar' ? 'درع الأمان السيبراني الصوتي' : 'Cyber-Safety Voice Guardian'}
              </span>
            </div>
          </button>
        </div>

        {/* Center: Exactly 5 Navigation Tabs in Exact Order (Active has Gold Underline) */}
        <nav className="hidden md:flex order-last min-[1400px]:order-none w-full min-[1400px]:w-auto justify-center items-center gap-1 lg:gap-2">
          {topTabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`relative px-2.5 lg:px-3.5 py-2 text-xs lg:text-sm font-semibold transition-all flex items-center gap-2 group whitespace-nowrap ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <span className={isActive ? 'text-[#D4AF37]' : 'text-slate-400 group-hover:text-slate-200'}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>

                {/* Gold Underline Bar on Active Tab matching Image 1 */}
                {isActive && (
                  <span className="absolute -bottom-3.5 left-1 right-1 h-[2.5px] bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.8)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Language Selector Pill & User Profile Icon (Matching Image 1) */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Mobile menu trigger */}
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white bg-[#0E172A] border border-[#1E2D48]"
            aria-label="Open Navigation"
          >
            <Shield className="w-5 h-5 text-[#D4AF37]" />
          </button>

          {/* Auto-Voice Guardian: reads risky verdicts aloud by itself */}
          <button
            type="button"
            role="switch"
            aria-checked={autoVoice}
            onClick={onToggleAutoVoice}
            data-testid="auto-voice-toggle"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold whitespace-nowrap transition-colors ${
              autoVoice
                ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#F0D98A] hover:bg-[#D4AF37]/25'
                : 'bg-[#091224]/90 border-[#233555] text-slate-400 hover:text-white'
            }`}
          >
            {autoVoice ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>
              {language === 'ar'
                ? `الحارس الصوتي التلقائي: ${autoVoice ? 'مفعّل' : 'متوقف'}`
                : `Auto-Voice Guardian: ${autoVoice ? 'ON' : 'OFF'}`}
            </span>
          </button>

          {/* Bilingual Language Selector Pill */}
          <div className="flex items-center bg-[#091224]/90 rounded-full border border-[#233555] px-3 py-1.5 shadow-sm text-xs font-medium">
            <button
              onClick={() => setLanguage('en')}
              className={`flex items-center gap-1 transition-colors ${
                language === 'en' ? 'text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-slate-300" />
              <span>English</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            <span className="text-slate-600 mx-2">|</span>
            <button
              onClick={() => setLanguage('ar')}
              className={`transition-colors font-sans ${
                language === 'ar' ? 'text-[#D4AF37] font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              العربية
            </button>
          </div>

          {/* Notification bell: opens Scam Alerts & Voice History */}
          <button
            onClick={onOpenTimeline}
            className="relative w-9 h-9 rounded-full bg-[#091224] border border-[#233555] flex items-center justify-center text-slate-200 hover:border-[#D4AF37] hover:text-[#F0D98A] transition-colors shadow-sm"
            aria-label={
              language === 'ar'
                ? `التنبيهات${unreadAlerts > 0 ? `، ${unreadAlerts} تنبيه احتيال` : ''}`
                : `Notifications${unreadAlerts > 0 ? `, ${unreadAlerts} scam alerts` : ''}`
            }
          >
            <Bell className="w-4 h-4" />
            {unreadAlerts > 0 && (
              <span
                data-testid="bell-badge"
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-[#070D1B]"
              >
                {unreadAlerts > 99 ? '99+' : unreadAlerts}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Gold Accent Separator Line along the bottom of Header matching Image 1 */}
      <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#D4AF37]/15 via-[#D4AF37]/60 to-[#D4AF37]/15 shadow-[0_1px_8px_rgba(212,175,55,0.3)]" />
    </header>
  );
};
