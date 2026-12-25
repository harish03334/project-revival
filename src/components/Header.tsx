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
} from 'lucide-react';
import { Language, NavigationTab } from '../types';
import { translations } from '../localization/translations';
import { FalconShieldLogo, UaeGeometricPattern } from './common/UaeVisuals';

interface HeaderProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  unreadAlerts: number;
  onOpenTimeline: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  language,
  setLanguage,
  unreadAlerts,
  onOpenTimeline,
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
    <header className="sticky top-0 z-40 relative overflow-hidden border-b border-[#1A253D] bg-[#070D1B]/80 px-3 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      {/* UAE geometric decorative pattern in corners matching Image 1 */}
      <div className="absolute top-0 right-0 w-72 h-36 translate-x-12 -translate-y-8 pointer-events-none opacity-20">
        <UaeGeometricPattern className="w-full h-full" opacity={0.35} />
      </div>

      <div className="relative z-10 mx-auto grid w-full grid-cols-1 items-center gap-y-2 min-[420px]:grid-cols-[minmax(0,1fr)_auto] min-[420px]:gap-x-3 min-[1440px]:grid-cols-[auto_minmax(0,1fr)_auto]">
        {/* Left: Gold Falcon Shield Logo & Branding (Matching Image 1) */}
        <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-2 min-[420px]:gap-3 min-[1440px]:col-start-1">
          <button
            onClick={() => setCurrentTab('assistant')}
            className="group flex min-w-0 items-center gap-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4AF37] sm:gap-3"
          >
            <FalconShieldLogo className="h-8 w-8 shrink-0 transition-transform group-hover:scale-105 sm:h-10 sm:w-10" />
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-1 leading-tight min-[420px]:gap-1.5">
                <span className="whitespace-nowrap text-[13px] font-black uppercase tracking-tight text-white sm:text-lg">
                  {language === 'ar' ? 'كورال كافاسام' : 'KURAL KAVASAM'}
                </span>
                <span className="font-mono text-[13px] font-black text-[#D4AF37] sm:text-lg">
                  UAE
                </span>
              </div>
              <span className="hidden text-[10px] font-medium tracking-wide text-slate-400 min-[420px]:block sm:text-[11px]">
                {language === 'ar' ? 'درع الأمان السيبراني الصوتي' : 'Cyber-Safety Voice Guardian'}
              </span>
            </div>
          </button>
        </div>

        {/* Center: Exactly 5 Navigation Tabs in Exact Order (Active has Gold Underline) */}
        <nav
          aria-label={language === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}
          className="col-span-full row-start-3 flex w-full min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[420px]:row-start-2 min-[1440px]:col-span-1 min-[1440px]:col-start-2 min-[1440px]:row-start-1 min-[1440px]:justify-center min-[1440px]:overflow-visible min-[1440px]:px-0 min-[1440px]:pb-0"
        >
          {topTabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`group relative flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 py-2 text-[11px] font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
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
                  <span className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.8)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Language Selector Pill and Notification Bell */}
        <div className="col-start-1 row-start-2 flex w-full shrink-0 items-center justify-end gap-2 min-[420px]:col-start-2 min-[420px]:row-start-1 min-[420px]:w-auto min-[1440px]:col-start-3">
          {/* Bilingual Language Selector Pill */}
          <div className="flex items-center border border-[#233555] bg-[#091224]/90 px-2 py-1.5 text-[10px] font-medium shadow-sm sm:px-3 sm:text-xs">
            <button
              onClick={() => setLanguage('en')}
              className={`flex items-center gap-1 transition-colors ${
                language === 'en' ? 'text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-slate-300" />
              <span>English</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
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
            className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-[#233555] bg-[#091224] text-slate-200 shadow-sm transition-colors hover:border-[#D4AF37] hover:text-[#F0D98A]"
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
                className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center bg-rose-600 px-1 text-[10px] font-black text-white ring-2 ring-[#070D1B]"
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
