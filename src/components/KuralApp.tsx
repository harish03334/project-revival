/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Language, NavigationTab, AssessmentResult } from '@/types';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MainDashboard } from './MainDashboard';
import { ScamChecker } from './ScamChecker';
import { CallScamAnalysis } from './CallScamAnalysis';
import { SmsMessageAnalysis } from './SmsMessageAnalysis';
import { SuspiciousLinkChecker } from './SuspiciousLinkChecker';
import { KnowledgeCentre } from './KnowledgeCentre';
import { IncidentReports } from './IncidentReports';
import { FamilySafety } from './FamilySafety';
import { SafetyTips } from './SafetyTips';
import { SettingsAndArchitecture } from './SettingsAndArchitecture';
import { SocOperationsDashboard } from './SocOperationsDashboard';
import { ScanRecord, SCANS_STORAGE_KEY, localToScan } from '@/services/scanService';

const SESSION_STORAGE_KEY = 'kural_kavasam_uae_session';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('assistant');
  const [language, setLanguage] = useState<Language>('en');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [sessionAssessments, setSessionAssessments] = useState<AssessmentResult[]>([]);

  // Restore this browser session's assessments after the page has loaded
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (stored) setSessionAssessments(JSON.parse(stored) as AssessmentResult[]);
    } catch {
      // Ignore unreadable session data
    }
  }, []);

  // Every real scan, kept in this browser so the dashboard reflects real activity
  const [scans, setScans] = useState<ScanRecord[]>([]);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SCANS_STORAGE_KEY);
      if (stored) setScans(JSON.parse(stored) as ScanRecord[]);
    } catch {
      // Ignore unreadable saved scans
    }
  }, []);

  const addScan = (scan: ScanRecord) => {
    setScans((prev) => {
      const updated = [scan, ...prev.filter((item) => item.id !== scan.id)].slice(0, 200);
      try {
        localStorage.setItem(SCANS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota
      }
      return updated;
    });
  };

  // Sync document language and text direction (RTL for Arabic, LTR for English)
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Persist assessments in session storage only
  const handleAssessmentCompleted = (newAssessment: AssessmentResult) => {
    addScan(localToScan(newAssessment, language));
    setSessionAssessments((prev) => {
      const updated = [newAssessment, ...prev.filter((item) => item.id !== newAssessment.id)];
      try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota
      }
      return updated;
    });
  };

  const handleClearSession = () => {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      localStorage.removeItem(SCANS_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setSessionAssessments([]);
    setScans([]);
  };

  return (
    <div className="min-h-screen bg-[#060B17] text-slate-100 flex flex-col font-sans">
      {/* Top Header Bar across full width (as in reference image) */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        language={language}
        setLanguage={setLanguage}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      {/* Main Container below Header */}
      <div className="flex-1 flex max-w-[1740px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 gap-6">
        {/* Sidebar Navigation */}
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          language={language}
          sessionCount={scans.length}
          isMobileOpen={isMobileMenuOpen}
          setIsMobileOpen={setIsMobileMenuOpen}
        />

        {/* Main Viewport Content */}
        <main className="flex-1 min-w-0">
            {currentTab === 'assistant' && (
              <MainDashboard
                language={language}
                scans={scans}
                onScanCompleted={addScan}
                setCurrentTab={setCurrentTab}
              />
            )}

            {currentTab === 'checker' && (
              <ScamChecker
                language={language}
                onAssessmentCompleted={handleAssessmentCompleted}
                sessionAssessments={sessionAssessments}
                onNavigateToReports={() => setCurrentTab('reports')}
              />
            )}

            {currentTab === 'call_scam' && (
              <CallScamAnalysis
                language={language}
                onAssessmentCompleted={handleAssessmentCompleted}
                onNavigateToReports={() => setCurrentTab('reports')}
              />
            )}

            {currentTab === 'sms_message' && (
              <SmsMessageAnalysis
                language={language}
                onAssessmentCompleted={handleAssessmentCompleted}
                onNavigateToReports={() => setCurrentTab('reports')}
              />
            )}

            {currentTab === 'link_checker' && (
              <SuspiciousLinkChecker language={language} />
            )}

            {currentTab === 'knowledge' && (
              <KnowledgeCentre language={language} />
            )}

            {currentTab === 'reports' && (
              <IncidentReports
                language={language}
                scans={scans}
                onStartScan={() => setCurrentTab('assistant')}
              />
            )}

            {currentTab === 'family_safety' && (
              <FamilySafety language={language} />
            )}

            {currentTab === 'safety_tips' && (
              <SafetyTips language={language} />
            )}

            {(currentTab === 'privacy' || currentTab === 'settings') && (
              <SettingsAndArchitecture
                language={language}
                sessionCount={scans.length}
                onClearSession={handleClearSession}
              />
            )}

            {currentTab === 'soc_operations' && (
              <SocOperationsDashboard language={language} />
            )}
          </main>
        </div>

        {/* Quiet Minimal Footer */}
        <footer className="border-t border-[#142036] bg-[#050914] py-4 text-xs text-slate-400">
          <div className="max-w-[1740px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono">
            <span>
              {language === 'ar'
                ? 'كورال كافاسام الإمارات · منصة الأمان السيبراني الصوتي'
                : 'Kural Kavasam UAE · Voice-First Cyber-Safety Guardian'}
            </span>
            <div className="flex items-center gap-3 text-slate-500">
              <span>
                {language === 'ar'
                  ? 'طوارئ: 999 | الجرائم الإلكترونية (ecrime.ae): 901 | أمان: 8002626'
                  : 'Police: 999 | Dubai eCrime: 901 | Abu Dhabi Aman: 800 2626'}
              </span>
              <span>·</span>
              <button
                onClick={() => setCurrentTab('privacy')}
                className="hover:text-[#D4AF37] transition-colors underline underline-offset-2"
              >
                {language === 'ar' ? 'الخصوصية والأمان' : 'Security & Privacy'}
              </button>
            </div>
          </div>
        </footer>
      </div>
    );
  }
