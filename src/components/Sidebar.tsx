import React from 'react';
import {
  Mic,
  Shield,
  BookOpen,
  FileText,
  Lock,
  ChevronRight,
  ShieldCheck,
  Phone,
  X,
} from 'lucide-react';
import { Language, NavigationTab } from '../types';
import { translations } from '../localization/translations';
import { DubaiSkylineIllustration } from './common/UaeVisuals';

interface SidebarProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  language: Language;
  sessionCount: number;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  language,
  sessionCount,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const t = translations[language];

  // Exactly the 5 primary modules shown in Image 1
  const modulesList: Array<{
    id: NavigationTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'assistant',
      label: language === 'ar' ? 'المساعد الصوتي للأمان' : 'Safety Assistant',
      icon: <Mic className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'checker',
      label: language === 'ar' ? 'اكتشاف الاحتيال' : 'Scam Detection',
      icon: <Shield className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'knowledge',
      label: language === 'ar' ? 'المعرفة السيبرانية بالإمارات' : 'UAE Safety Knowledge',
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'reports',
      label: language === 'ar' ? 'تقارير الحوادث' : 'Incident Reports',
      icon: <FileText className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'privacy',
      label: language === 'ar' ? 'الأمان والخصوصية' : 'Security & Privacy',
      icon: <Lock className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleSelectTab = (tab: NavigationTab) => {
    setCurrentTab(tab);
    setIsMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full space-y-4">
      {/* Top Section */}
      <div className="space-y-4">
        {/* Card 1: System Status Widget (Matching Image 1) */}
        <div className="p-3.5 rounded-2xl bg-[#091224] border border-[#192A48] flex items-center gap-3.5 shadow-lg">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block leading-tight">
              {language === 'ar' ? 'حالة النظام' : 'System Status'}
            </span>
            <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{language === 'ar' ? 'كافة الأنظمة جاهزة' : 'All Systems Ready'}</span>
            </span>
          </div>
        </div>

        {/* Security Modules Heading with Horizontal Divider Line (Matching Image 1) */}
        <div>
          <div className="flex items-center gap-2 pb-2.5 px-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono shrink-0">
              {language === 'ar' ? 'وحدات الأمان' : 'SECURITY MODULES'}
            </span>
            <span className="h-px bg-[#18263E] flex-1" />
          </div>

          {/* Exactly the 5 Modules matching Image 1 */}
          <div className="space-y-1.5">
            {modulesList.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-semibold transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-[#98722B] via-[#7B591E] to-[#593E12] text-white shadow-lg shadow-[#D4AF37]/15 ring-1 ring-[#D4AF37]/50'
                      : 'text-slate-300 hover:text-white hover:bg-[#0C1528]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.id === 'reports' && sessionCount > 0 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-[#111C33] text-amber-300 border border-[#213559]">
                        {sessionCount}
                      </span>
                    )}
                    {isActive && (
                      <ChevronRight className="w-4 h-4 text-white rtl:rotate-180" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="space-y-3.5 pt-2">
        {/* Card 2: UAE Emergency Lines (Matching Image 1) */}
        <div className="p-3.5 rounded-2xl bg-[#091224] border border-[#192A48] text-xs shadow-md">
          <div className="flex items-center gap-2 text-slate-200 font-bold mb-2.5">
            <div className="w-7 h-7 rounded-full bg-[#121D33] border border-[#21355A] flex items-center justify-center text-amber-400 shrink-0">
              <Phone className="w-3.5 h-3.5" />
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wide">
              {language === 'ar' ? 'خطوط طوارئ الإمارات' : 'UAE Emergency Lines'}
            </span>
          </div>
          <div className="space-y-1.5 text-[11px] font-mono">
            <div className="flex justify-between items-center text-slate-300">
              <span className="text-slate-400">Dubai Police eCrime</span>
              <span className="text-white font-bold font-mono">901</span>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span className="text-slate-400">Abu Dhabi Aman</span>
              <span className="text-white font-bold font-mono">800 2626</span>
            </div>
          </div>
        </div>

        {/* Card 3: Stay Safe. Stay Secure. (Matching Image 1) */}
        <div className="rounded-2xl bg-gradient-to-br from-[#091326] via-[#070D1B] to-[#040812] border border-[#192A48] p-3.5 text-center overflow-hidden relative shadow-md">
          <div className="flex items-center justify-between text-left rtl:text-right mb-2">
            <div>
              <h4 className="text-xs font-bold text-white font-sans leading-tight">
                {language === 'ar' ? 'كن آمناً.' : 'Stay Safe.'}
              </h4>
              <h4 className="text-xs font-bold text-[#D4AF37] font-sans leading-tight">
                {language === 'ar' ? 'ابقَ محمياً.' : 'Stay Secure.'}
              </h4>
              <p className="text-[9px] text-slate-400 mt-0.5">
                {language === 'ar' ? 'معاً من أجل إمارات أكثر أماناً' : 'Together for a Safer UAE'}
              </p>
            </div>
          </div>
          {/* Golden Dubai Skyline Illustration */}
          <div className="pt-1">
            <DubaiSkylineIllustration className="w-full h-11 text-[#D4AF37]" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 lg:hidden"
        />
      )}

      {/* Mobile Slide-Out Drawer */}
      <div
        className={`fixed inset-y-0 z-50 w-72 bg-[#060B17] border-r border-[#15223A] rtl:border-r-0 rtl:border-l p-4 flex flex-col transition-transform duration-200 ease-in-out lg:hidden ${
          isMobileOpen
            ? 'translate-x-0'
            : language === 'ar'
            ? 'translate-x-full right-0'
            : '-translate-x-full left-0'
        } ${language === 'ar' ? 'right-0' : 'left-0'}`}
      >
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#15223A]">
          <span className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
            {language === 'ar' ? 'وحدات الأمان' : 'Security Modules'}
          </span>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{sidebarContent}</div>
      </div>

      {/* Desktop In-Flow Sidebar (Strictly below Header without fixed overlay conflicts) */}
      <aside className="w-72 shrink-0 hidden lg:block">
        {sidebarContent}
      </aside>
    </>
  );
};
