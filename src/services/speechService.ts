/**
 * Speech Recognition and Synthesis Service
 * Uses native Web Speech API where available.
 * Never simulates fake recognition when unsupported or denied.
 */

import { Language } from '../types';

export interface SpeechRecognitionResultPayload {
  transcript: string;
  isFinal: boolean;
}

export type RecognitionStatus =
  | 'idle'
  | 'requesting_permission'
  | 'listening'
  | 'processing'
  | 'stopped'
  | 'error'
  | 'unsupported';

// Browser-level SpeechRecognition interface declarations
interface IWindowSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((this: IWindowSpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: IWindowSpeechRecognition, ev: any) => void) | null;
  onerror: ((this: IWindowSpeechRecognition, ev: any) => void) | null;
  onend: ((this: IWindowSpeechRecognition, ev: Event) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => IWindowSpeechRecognition;
    webkitSpeechRecognition?: new () => IWindowSpeechRecognition;
  }
}

/** Languages the voice alert can be spoken in */
export type SpeechLanguage = 'en' | 'ar' | 'hi' | 'ur' | 'tl';

const languagePrefixes: Record<SpeechLanguage, string[]> = {
  en: ['en'],
  ar: ['ar'],
  hi: ['hi'],
  ur: ['ur'],
  tl: ['fil', 'tl'],
};

/** Use the selected locale, falling back only when a loaded OS voice list lacks it. */
export function resolveVoiceLanguage(
  lang: SpeechLanguage,
  voices: Array<Pick<SpeechSynthesisVoice, 'lang'>>,
): SpeechLanguage {
  const hasLanguage = (prefixes: string[]) =>
    voices.some((voice) => prefixes.some((prefix) => voice.lang.toLowerCase().startsWith(prefix)));
  if (hasLanguage(languagePrefixes[lang])) return lang;
  if (lang !== 'hi' && lang !== 'ur' && lang !== 'tl') return lang;
  // An empty voice list means the browser has not exposed its voice packs yet;
  // keep the requested locale rather than prematurely changing the warning language.
  if (voices.length === 0) return lang;
  return 'en';
}

const SPEECH_LOCALE: Record<SpeechLanguage, string> = {
  en: 'en-US',
  ar: 'ar-AE',
  hi: 'hi-IN',
  ur: 'ur-PK',
  tl: 'tl-PH',
};

export const speechLocaleFor = (lang: SpeechLanguage): string => SPEECH_LOCALE[lang];

class SpeechService {
  private recognitionInstance: IWindowSpeechRecognition | null = null;
  private isRecognitionActive = false;
  private currentLanguage: Language = 'en';

  /**
   * Check if speech recognition is available in current browser
   */
  public isRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  /**
   * Check if speech synthesis (TTS) is available
   */
  public isSynthesisSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  /**
   * Test available browser voices for current language
   */
  public getAvailableVoices(lang: SpeechLanguage): SpeechSynthesisVoice[] {
    if (!this.isSynthesisSupported()) return [];
    const allVoices = window.speechSynthesis.getVoices();
    // Tagalog voices are listed as Filipino (fil) in most browsers
    const prefixes = lang === 'tl' ? ['fil', 'tl'] : [lang];
    return allVoices.filter((v) => prefixes.some((prefix) => v.lang.toLowerCase().startsWith(prefix)));
  }

  /** False only when the browser lists its voices and none speaks this language. */
  public hasVoiceFor(lang: SpeechLanguage): boolean {
    if (!this.isSynthesisSupported()) return false;
    return window.speechSynthesis.getVoices().length === 0 || this.getAvailableVoices(lang).length > 0;
  }

  /** Resolve unavailable Hindi, Urdu, or Tagalog voices to en-US. */
  public resolveVoiceLanguage(lang: SpeechLanguage): SpeechLanguage {
    const voices = this.isSynthesisSupported() ? window.speechSynthesis.getVoices() : [];
    return resolveVoiceLanguage(lang, voices);
  }

  /**
   * Request microphone permission explicitly via mediaDevices
   */
  public async requestMicrophonePermission(): Promise<{ granted: boolean; error?: string }> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return { granted: false, error: 'MediaDevices API not supported' };
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop tracks immediately after testing permission
      stream.getTracks().forEach((track) => track.stop());
      return { granted: true };
    } catch (err: any) {
      const errorMsg =
        err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
          ? 'Permission denied by user'
          : err.message || 'Microphone access failed';
      return { granted: false, error: errorMsg };
    }
  }

  /**
   * Start listening using native Web Speech API
   */
  public startListening({
    lang,
    onResult,
    onError,
    onStatusChange,
  }: {
    lang: Language;
    onResult: (payload: SpeechRecognitionResultPayload) => void;
    onError: (errorMessage: string) => void;
    onStatusChange: (status: RecognitionStatus) => void;
  }): boolean {
    if (!this.isRecognitionSupported()) {
      onStatusChange('unsupported');
      onError('Speech recognition is not supported in this browser environment.');
      return false;
    }

    // Stop any existing instance
    this.stopListening();

    try {
      const SpeechRecognitionConstructor =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognitionConstructor) {
        onStatusChange('unsupported');
        return false;
      }

      const recognition = new SpeechRecognitionConstructor();
      this.recognitionInstance = recognition;
      this.currentLanguage = lang;

      recognition.continuous = true;
      recognition.interimResults = true;
      // Language code: ar-AE / ar-SA for Arabic, en-US / en-GB for English
      recognition.lang = lang === 'ar' ? 'ar-AE' : 'en-US';

      recognition.onstart = () => {
        this.isRecognitionActive = true;
        onStatusChange('listening');
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const result = event.results[i];
          const transcriptSegment = result[0]?.transcript || '';
          if (result.isFinal) {
            finalTranscript += transcriptSegment;
          } else {
            interimTranscript += transcriptSegment;
          }
        }

        const combined = (finalTranscript + ' ' + interimTranscript).trim();
        if (combined) {
          onResult({
            transcript: combined,
            isFinal: !!finalTranscript,
          });
        }
      };

      recognition.onerror = (event: any) => {
        this.isRecognitionActive = false;
        const errType = event.error || 'speech_error';
        let friendlyMessage = `Speech recognition error: ${errType}`;
        if (errType === 'not-allowed') {
          friendlyMessage =
            lang === 'ar'
              ? 'تم رفض إذن استخدام الميكروفون في المتصفح.'
              : 'Microphone access was denied in browser settings.';
        } else if (errType === 'no-speech') {
          friendlyMessage =
            lang === 'ar' ? 'لم يتم رصد أي صوت. يرجى المحاولة والتحدث بوضوح.' : 'No speech was detected. Please try again.';
        }
        onStatusChange('error');
        onError(friendlyMessage);
      };

      recognition.onend = () => {
        this.isRecognitionActive = false;
        onStatusChange('stopped');
      };

      recognition.start();
      return true;
    } catch (err: any) {
      this.isRecognitionActive = false;
      onStatusChange('error');
      onError(err.message || 'Failed to initialize speech recognition');
      return false;
    }
  }

  /**
   * Stop active listening
   */
  public stopListening(): void {
    if (this.recognitionInstance) {
      try {
        this.recognitionInstance.stop();
      } catch {
        // Ignore if already stopped
      }
      this.recognitionInstance = null;
    }
    this.isRecognitionActive = false;
  }

  /**
   * Speak text via Web SpeechSynthesis API
   */
  public speak(
    text: string,
    lang: SpeechLanguage,
    onStart?: () => void,
    onEnd?: () => void
  ): boolean {
    if (!this.isSynthesisSupported()) {
      return false;
    }

    try {
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechLocaleFor(lang);
      utterance.rate = 0.95; // Slightly slower for crisp cyber-safety advice
      utterance.pitch = 1.0;

      // Select specific regional voice if present
      const voices = this.getAvailableVoices(lang);
      if (voices.length > 0) {
        // Prefer local service voice
        const preferred = voices.find((v) => v.localService) || voices[0];
        if (preferred) utterance.voice = preferred;
      }

      if (onStart) utterance.onstart = onStart;
      if (onEnd) utterance.onend = onEnd;
      utterance.onerror = () => {
        if (onEnd) onEnd();
      };

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Stop any active audio speech
   */
  public stopSpeaking(): void {
    if (this.isSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

export const speechService = new SpeechService();
