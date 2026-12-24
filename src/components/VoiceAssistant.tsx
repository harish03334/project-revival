import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  RefreshCw,
  Send,
  AlertCircle,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Radio,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { AssessmentResult, Language, PresetScenario } from '../types';
import { translations } from '../localization/translations';
import { RecognitionStatus, speechService } from '../services/speechService';
import { assessScam, PRESET_SCENARIOS } from '../engine/scamRules';
import { AssessmentCard } from './AssessmentCard';

interface VoiceAssistantProps {
  language: Language;
  onAssessmentCompleted: (assessment: AssessmentResult) => void;
  onNavigateToReports?: () => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  language,
  onAssessmentCompleted,
  onNavigateToReports,
}) => {
  const t = translations[language];

  // Speech Recognition state
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [recognitionStatus, setRecognitionStatus] = useState<RecognitionStatus>('idle');
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [currentAssessment, setCurrentAssessment] = useState<AssessmentResult | null>(null);
  const [copiedTranscript, setCopiedTranscript] = useState(false);

  // Check support on mount
  useEffect(() => {
    const supported = speechService.isRecognitionSupported();
    setIsSupported(supported);
  }, []);

  // Stop mic if language changes
  useEffect(() => {
    if (recognitionStatus === 'listening') {
      speechService.stopListening();
      setRecognitionStatus('stopped');
    }
  }, [language]);

  const handleStartListening = async () => {
    setPermissionError(null);
    setRecognitionStatus('requesting_permission');

    const permResult = await speechService.requestMicrophonePermission();
    if (!permResult.granted) {
      setRecognitionStatus('error');
      setPermissionError(t.voice.micDenied);
      return;
    }

    const started = speechService.startListening({
      lang: language,
      onResult: (payload) => {
        setTranscript(payload.transcript);
        setTextInput(payload.transcript);
      },
      onError: (errMessage) => {
        setPermissionError(errMessage);
      },
      onStatusChange: (status) => {
        setRecognitionStatus(status);
      },
    });

    if (!started) {
      setRecognitionStatus('error');
    }
  };

  const handleStopListening = () => {
    speechService.stopListening();
    setRecognitionStatus('stopped');
  };

  const handleAnalyze = (contentToAnalyze?: string) => {
    const targetText = contentToAnalyze || textInput || transcript;
    if (!targetText.trim()) return;

    if (recognitionStatus === 'listening') {
      speechService.stopListening();
      setRecognitionStatus('stopped');
    }

    setIsAnalyzing(true);
    // Local deterministic engine evaluation
    const result = assessScam(targetText, language);
    result.inputType = transcript && !textInput ? 'voice' : 'text';

    setCurrentAssessment(result);
    onAssessmentCompleted(result);
    setIsAnalyzing(false);
  };

  const handleSelectPreset = (scenario: PresetScenario) => {
    setTextInput(scenario.text);
    setTranscript('');
    handleAnalyze(scenario.text);
  };

  const handleReset = () => {
    setTextInput('');
    setTranscript('');
    setCurrentAssessment(null);
    setPermissionError(null);
    if (recognitionStatus === 'listening') {
      speechService.stopListening();
      setRecognitionStatus('idle');
    }
  };

  const handleCopyTranscript = async () => {
    if (!transcript) return;
    try {
      await navigator.clipboard.writeText(transcript);
      setCopiedTranscript(true);
      setTimeout(() => setCopiedTranscript(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Hero Banner with Enterprise Cybersecurity Identity */}
      <div className="relative rounded-2xl bg-gradient-to-b from-[#0E172A] via-[#0A1122] to-[#070D1B] border border-[#1E2D48] p-6 sm:p-8 overflow-hidden shadow-2xl">
        {/* Subtle geometric background motif */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center max-w-2xl mx-auto">
          {/* Subtle status tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111C33] border border-[#22355A] text-slate-300 text-xs font-medium mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-emerald-400 font-mono font-semibold">
              {language === 'ar' ? 'نظام الحماية الصوتي المباشر' : 'Voice-First Cyber Safety System'}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">
              {language === 'ar' ? 'دولة الإمارات' : 'United Arab Emirates'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
            {t.hero.title}
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {t.hero.subtitle}
          </p>

          <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-slate-400 font-mono">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t.hero.privacyNotice}</span>
          </div>
        </div>

        {/* Central Voice Assistant Interface Core */}
        <div className="mt-8 flex flex-col items-center">
          {/* Status Label Above Mic */}
          <div className="mb-4">
            {recognitionStatus === 'listening' ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>{t.hero.listeningPrompt}</span>
              </div>
            ) : recognitionStatus === 'requesting_permission' ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{t.voice.micAccessNeeded}</span>
              </div>
            ) : !isSupported ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{t.voice.unsupported}</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-slate-300 text-xs font-medium">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {language === 'ar'
                    ? 'المساعد جاهز — اضغط على الميكروفون للتحدث'
                    : 'Assistant Ready — Tap mic to describe a call or message'}
                </span>
              </div>
            )}
          </div>

          {/* Voice Microphone Interaction Disc */}
          <div className="relative flex items-center justify-center my-3">
            {/* Outer animated radar aura when listening */}
            {recognitionStatus === 'listening' && (
              <>
                <div className="absolute w-36 h-36 rounded-full bg-emerald-500/20 animate-radar" />
                <div className="absolute w-44 h-44 rounded-full bg-emerald-500/10 animate-radar [animation-delay:0.7s]" />
              </>
            )}

            {/* Static refined ring in idle */}
            <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-b from-[#1E2D48] via-[#10B981]/20 to-[#D4AF37]/20 flex items-center justify-center shadow-2xl">
              <button
                onClick={
                  recognitionStatus === 'listening'
                    ? handleStopListening
                    : handleStartListening
                }
                disabled={!isSupported}
                className={`relative z-10 w-28 h-28 rounded-full flex flex-col items-center justify-center transition-all duration-300 transform active:scale-95 shadow-2xl ${
                  !isSupported
                    ? 'bg-[#10192A] text-slate-600 border border-[#1E2C44] cursor-not-allowed'
                    : recognitionStatus === 'listening'
                    ? 'bg-gradient-to-br from-rose-600 to-rose-700 text-white shadow-rose-950/60 ring-4 ring-rose-500/30'
                    : 'bg-gradient-to-br from-[#10B981] via-[#059669] to-[#047857] text-white shadow-emerald-950/60 hover:brightness-110 hover:scale-102 ring-4 ring-emerald-500/20'
                }`}
                aria-label={
                  recognitionStatus === 'listening'
                    ? t.hero.stopListening
                    : t.hero.startListening
                }
              >
                {recognitionStatus === 'listening' ? (
                  <>
                    <MicOff className="w-8 h-8 animate-pulse" />
                    <span className="text-[10px] font-bold mt-1 uppercase tracking-wider font-mono">
                      {language === 'ar' ? 'إيقاف' : 'Stop'}
                    </span>
                  </>
                ) : (
                  <>
                    <Mic className="w-8 h-8" />
                    <span className="text-[10px] font-bold mt-1 uppercase tracking-wider font-mono">
                      {language === 'ar' ? 'ابدأ الاستماع' : 'Listen'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Animated Waveform Visualization (7 Bars) */}
          <div className="flex items-center justify-center gap-1.5 h-10 my-2">
            {recognitionStatus === 'listening' ? (
              <>
                <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-1" />
                <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-2" />
                <span className="w-1.5 rounded-full bg-[#D4AF37] animate-voice-wave-3" />
                <span className="w-1.5 rounded-full bg-emerald-300 animate-voice-wave-4" />
                <span className="w-1.5 rounded-full bg-[#D4AF37] animate-voice-wave-5" />
                <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-6" />
                <span className="w-1.5 rounded-full bg-emerald-400 animate-voice-wave-7" />
              </>
            ) : (
              <div className="flex items-center gap-1 opacity-20">
                <span className="w-1.5 h-2 rounded-full bg-slate-500" />
                <span className="w-1.5 h-2 rounded-full bg-slate-500" />
                <span className="w-1.5 h-2 rounded-full bg-slate-500" />
                <span className="w-1.5 h-2 rounded-full bg-slate-500" />
                <span className="w-1.5 h-2 rounded-full bg-slate-500" />
              </div>
            )}
          </div>

          {/* Permission Error Display */}
          {permissionError && (
            <div className="mt-2 p-3 max-w-lg rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{permissionError}</span>
            </div>
          )}

          {/* Live Transcript Box (if voice captured) */}
          {transcript && (
            <div className="w-full max-w-2xl mt-4 p-4 rounded-xl bg-[#091122] border border-[#223557] text-left">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5" />
                  <span>{t.voice.transcriptLabel}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyTranscript}
                    className="text-slate-400 hover:text-white transition-colors"
                    title="Copy Transcript"
                  >
                    {copiedTranscript ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setTranscript('');
                      setTextInput('');
                    }}
                    className="text-slate-500 hover:text-slate-300 transition-colors"
                    title="Clear Transcript"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-100 font-mono leading-relaxed bg-[#060B16] p-3 rounded-lg border border-[#16243E]">
                {transcript}
              </p>
            </div>
          )}
        </div>

        {/* Text-Based Alternative Input */}
        <div className="mt-8 pt-6 border-t border-[#1C2C48] max-w-3xl mx-auto">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono">
            {t.hero.textAlternative}
          </label>
          <div className="relative">
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={t.hero.inputPlaceholder}
              rows={3}
              className="w-full rounded-xl bg-[#091122] border border-[#1E2E4B] px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-sans transition-colors resize-y min-h-[95px]"
            />
          </div>

          {/* Action Row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {textInput && (
                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 bg-[#10192A] hover:bg-[#15233D] border border-[#1F304E] rounded-lg transition-colors"
                >
                  {t.hero.clearInput}
                </button>
              )}
            </div>

            <button
              onClick={() => handleAnalyze()}
              disabled={!textInput.trim() && !transcript.trim()}
              className={`flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold rounded-xl shadow-lg transition-all ${
                textInput.trim() || transcript.trim()
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-emerald-950/40 active:scale-98'
                  : 'bg-[#101A2D] text-slate-600 border border-[#19273E] cursor-not-allowed'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{language === 'ar' ? 'جارٍ الفحص...' : 'Analyzing Threat...'}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{t.hero.analyzeButton}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* UAE Scam Scenarios Presets (Quick Test) */}
        <div className="mt-8 pt-6 border-t border-[#1C2C48] max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{t.hero.tryScenariosTitle}</span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">
              {language === 'ar' ? 'سيناريوهات واقعية بالإمارات' : 'Real-world UAE cases'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRESET_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                onClick={() => handleSelectPreset(scenario)}
                className="text-left p-3 rounded-xl bg-[#091122]/90 hover:bg-[#101C33] border border-[#1A2842] hover:border-[#25395E] transition-all group flex items-start gap-2.5"
              >
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    scenario.expectedRisk === 'high'
                      ? 'bg-rose-500 ring-2 ring-rose-500/20'
                      : 'bg-emerald-500 ring-2 ring-emerald-500/20'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-xs text-slate-200 group-hover:text-emerald-300 block truncate">
                    {scenario.title}
                  </span>
                  <span className="text-[11px] text-slate-400 block truncate font-mono">
                    {scenario.categoryLabel}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Assessment Output Result */}
      {currentAssessment && (
        <div className="max-w-4xl mx-auto scroll-mt-20">
          <AssessmentCard
            assessment={currentAssessment}
            language={language}
            onReset={handleReset}
            onNavigateToReports={onNavigateToReports}
          />
        </div>
      )}
    </div>
  );
};
