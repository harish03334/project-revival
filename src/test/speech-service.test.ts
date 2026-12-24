import { describe, expect, it } from 'vitest';
import { resolveVoiceLanguage } from '@/services/speechService';

describe('expat voice language fallback', () => {
  it('keeps the selected language when a matching native voice exists', () => {
    expect(resolveVoiceLanguage('hi', [{ lang: 'hi-IN' }])).toBe('hi');
    expect(resolveVoiceLanguage('tl', [{ lang: 'fil-PH' }])).toBe('tl');
  });

  it('uses English when Hindi, Urdu, or Tagalog voices are unavailable', () => {
    const voices = [{ lang: 'en-US' }, { lang: 'fr-FR' }];
    expect(resolveVoiceLanguage('hi', voices)).toBe('en');
    expect(resolveVoiceLanguage('ur', voices)).toBe('en');
    expect(resolveVoiceLanguage('tl', voices)).toBe('en');
  });

  it('uses Arabic when it is available and English is not', () => {
    expect(resolveVoiceLanguage('hi', [{ lang: 'ar-AE' }])).toBe('ar');
  });

  it('falls back to the English locale while the browser voice list is empty', () => {
    expect(resolveVoiceLanguage('ur', [])).toBe('en');
  });
});