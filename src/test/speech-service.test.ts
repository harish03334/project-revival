import { describe, expect, it } from 'vitest';
import { resolveVoiceLanguage, speechLocaleFor } from '@/services/speechService';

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

  it('falls back to English rather than Arabic when a selected voice pack is missing', () => {
    expect(resolveVoiceLanguage('hi', [{ lang: 'ar-AE' }])).toBe('en');
  });

  it('keeps the selected locale until the browser has loaded its voice list', () => {
    expect(resolveVoiceLanguage('ur', [])).toBe('ur');
  });

  it('uses the requested native locales for all five voice choices', () => {
    expect(speechLocaleFor('en')).toBe('en-US');
    expect(speechLocaleFor('ar')).toBe('ar-AE');
    expect(speechLocaleFor('hi')).toBe('hi-IN');
    expect(speechLocaleFor('ur')).toBe('ur-PK');
    expect(speechLocaleFor('tl')).toBe('tl-PH');
  });
});