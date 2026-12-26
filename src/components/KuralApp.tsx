/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Language, NavigationTab, AssessmentResult } from '@/types';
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
import { GuardianTimeline } from './GuardianTimeline';
import { type UAEEmirate } from '@/services/emirateRouting';
import {
  ScanRecord,
  SCANS_STORAGE_KEY,
  knowledgeArticleForSource,
  localToScan,
  detectedScamCount,
  type VoiceLanguage,
} from '@/services/scanService';
import dubaiHeroAsset from '@/assets/dubai-skyline-hero.jpg.asset.json';

const SESSION_STORAGE_KEY = 'kural_kavasam_uae_session';
const TIMELINE_CLEARED_KEY = 'kural_kavasam_uae_timeline_cleared';
const dubaiHeroSkyline = dubaiHeroAsset.url;

const readStamp = (key: string) => {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
};
const writeStamp = (key: string, value: number) => {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Ignore quota
  }
};

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('assistant');
  const [language, setLanguage] = useState<Language>('en');
  const [voiceShieldLanguage, setVoiceShieldLanguage] = useState<VoiceLanguage | null>(null);
  const [selectedEmirate, setSelectedEmirate] = useState<UAEEmirate>('auto');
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
  // Recent Activity intentionally starts empty and tracks only this app session.
  const [recentSessionScans, setRecentSessionScans] = useState<ScanRecord[]>([]);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SCANS_STORAGE_KEY);
      if (stored) setScans(JSON.parse(stored) as ScanRecord[]);
    } catch {
      // Ignore unreadable saved scans
    }
  }, []);

  const addScan = (scan: ScanRecord) => {
    setRecentSessionScans((prev) => [scan, ...prev.filter((item) => item.id !== scan.id)].slice(0, 200));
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

  // The layout never mirrors: Arabic only changes the words, not which side things sit on
  useEffect(() => {
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Notification bell and its timeline drawer
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [timelineClearedAt, setTimelineClearedAt] = useState(0);
  useEffect(() => {
    setTimelineClearedAt(readStamp(TIMELINE_CLEARED_KEY));
  }, []);

  const openTimeline = () => setIsTimelineOpen(true);
  const closeTimeline = React.useCallback(() => setIsTimelineOpen(false), []);
  const clearTimeline = () => {
    const stamp = Date.now();
    setTimelineClearedAt(stamp);
    writeStamp(TIMELINE_CLEARED_KEY, stamp);
  };
  const timelineScans = scans.filter((scan) => scan.timestamp > timelineClearedAt);
  const unreadAlerts = detectedScamCount(timelineScans);

  // A knowledge source pill opens the matching Knowledge Centre article
  const [knowledgeArticleId, setKnowledgeArticleId] = useState<string | null>(null);
  const openKnowledgeSource = (source: string) => {
    setKnowledgeArticleId(knowledgeArticleForSource(source));
    setCurrentTab('knowledge');
  };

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
    setRecentSessionScans([]);
  };

  const clearRecentHistory = () => setRecentSessionScans([]);

  return (
    <div
      id="kural-app-shell"
      dir="ltr"
      className="kural-app-shell relative isolate min-h-screen overflow-x-hidden bg-transparent font-sans text-slate-100"
    >
      <img
        src={dubaiHeroSkyline}
        alt=""
        aria-hidden="true"
        width={1376}
        height={768}
        fetchPriority="high"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover object-center"
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-[#040812]/60" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          language={language}
          setLanguage={setLanguage}
          unreadAlerts={unreadAlerts}
          onOpenTimeline={openTimeline}
        />

        <GuardianTimeline
          open={isTimelineOpen}
          onClose={closeTimeline}
          scans={timelineScans}
          language={language}
          onClear={clearTimeline}
        />

        <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-5">
          <main className="w-full min-w-0">
            {currentTab === 'assistant' && (
              <MainDashboard
                language={language}
                voiceShieldLanguage={voiceShieldLanguage}
                onVoiceShieldLanguageChange={setVoiceShieldLanguage}
                selectedEmirate={selectedEmirate}
                onSelectedEmirateChange={setSelectedEmirate}
                scans={scans}
                recentSessionScans={recentSessionScans}
                onScanCompleted={addScan}
                setCurrentTab={setCurrentTab}
                onOpenSource={openKnowledgeSource}
                onClearHistory={clearRecentHistory}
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
              <KnowledgeCentre
                key={knowledgeArticleId ?? 'default'}
                language={language}
                initialArticleId={knowledgeArticleId}
              />
            )}

            {currentTab === 'reports' && (
              <IncidentReports
                language={language}
                voiceShieldLanguage={voiceShieldLanguage}
                onVoiceShieldLanguageChange={setVoiceShieldLanguage}
                selectedEmirate={selectedEmirate}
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

        <footer className="border-t border-[#142036] bg-[#050914]/85 py-4 text-xs text-slate-400">
          <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono">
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
      </div>
    );
  }
