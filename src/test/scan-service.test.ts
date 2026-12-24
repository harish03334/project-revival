import { describe, expect, it } from 'vitest';
import {
  currentRiskScore,
  currentRiskStatus,
  parseWebhookResponse,
  shouldVoiceAlert,
  detectedScamCount,
  voiceAlertText,
  threatCategoryOf,
  type ScanRecord,
} from '@/services/scanService';

const answer = {
  user_message: 'Emirates Post: Pay AED 14.50 customs fee at emiratespost-uae-verify.com',
  risk_level: 'High',
  risk_score: 95,
  reason: 'Phishing',
  warning_indicators: ['Suspicious domain'],
  safe_actions: ['Do not click'],
  retrieved_sources: ['uae-scam-05-fake-uaepass'],
  uncertainty_notes: '',
};

const record = (riskScore: number): ScanRecord => ({
  ...parseWebhookResponse({ ...answer, risk_score: riskScore }, ''),
  id: String(riskScore),
  timestamp: 0,
  language: 'en',
  engine: 'live',
});

describe('scam-check answer', () => {
  it('reads a direct JSON object', () => {
    const v = parseWebhookResponse(answer, 'x');
    expect(v.riskLevel).toBe('High');
    expect(v.riskScore).toBe(95);
    expect(v.retrievedSources).toEqual(['uae-scam-05-fake-uaepass']);
  });

  it('reads an array-wrapped object', () => {
    expect(parseWebhookResponse([answer], 'x').riskScore).toBe(95);
  });
});

describe('flexible answer shapes from n8n', () => {
  it('reads an output-wrapped object', () => {
    expect(parseWebhookResponse({ output: answer }, 'x').riskScore).toBe(95);
  });

  it('reads an array with an output wrapper', () => {
    expect(parseWebhookResponse([{ output: answer }], 'x').riskLevel).toBe('High');
  });

  it('reads an output that is JSON text, also inside a code fence', () => {
    expect(parseWebhookResponse([{ output: JSON.stringify(answer) }], 'x').riskScore).toBe(95);
    expect(
      parseWebhookResponse({ output: '```json\n' + JSON.stringify(answer) + '\n```' }, 'x').riskScore,
    ).toBe(95);
  });

  it('reads a raw response body', () => {
    expect(parseWebhookResponse(JSON.stringify([answer]), 'x').riskScore).toBe(95);
  });

  it('rejects an answer with no verdict, such as a workflow error', () => {
    expect(() => parseWebhookResponse('{"message":"Error in workflow"}', 'x')).toThrow();
    expect(() => parseWebhookResponse('', 'x')).toThrow();
  });
});

describe('scam risk gauge', () => {
  it('shows the scam risk directly: risk 95 gives 95 and high risk', () => {
    expect(currentRiskScore([record(95)])).toBe(95);
    expect(currentRiskStatus([record(95)])).toBe('danger');
  });

  it('is 0 before any scan', () => {
    expect(currentRiskScore([])).toBe(0);
    expect(currentRiskStatus([])).toBe('safe');
  });

  it('follows the latest scan', () => {
    expect(currentRiskScore([record(95), record(10)])).toBe(95);
  });
});

describe('threat category', () => {
  it('sorts the three demo scams into their UAE categories', () => {
    const cat = (userMessage: string) =>
      threatCategoryOf({ userMessage, retrievedSources: [], riskLevel: 'High' });
    expect(cat(answer.user_message)).toBe('delivery');
    expect(
      cat('UAE PASS: Your digital ID will be suspended in 2 hours. Verify biometrics now at uaepass-kyc-update.net'),
    ).toBe('uaepass');
    expect(
      cat('UAE Central Bank: Your bank account is frozen due to EID expiry. Call +971509981234 immediately.'),
    ).toBe('banking');
    expect(cat('You won a prize, click here')).toBe('phishing');
  });
});

describe('voice alert and notification bell', () => {
  const scan = (riskLevel: ScanRecord['riskLevel'], timestamp: number): ScanRecord => ({
    ...parseWebhookResponse(answer, 'x'),
    riskLevel,
    id: `${riskLevel}-${timestamp}`,
    timestamp,
    language: 'en',
    engine: 'live',
  });

  it('speaks automatically from risk score 40 upwards, or when rated Medium or High', () => {
    expect(shouldVoiceAlert({ riskScore: 39, riskLevel: 'Low' })).toBe(false);
    expect(shouldVoiceAlert({ riskScore: 40, riskLevel: 'Low' })).toBe(true);
    expect(shouldVoiceAlert({ riskScore: 30, riskLevel: 'Medium' })).toBe(true);
    expect(shouldVoiceAlert({ riskScore: 95, riskLevel: 'High' })).toBe(true);
  });

  it('counts every High and Medium scan on the bell', () => {
    const scans = [scan('High', 300), scan('Low', 250), scan('Medium', 200), scan('High', 100)];
    expect(detectedScamCount(scans)).toBe(3);
    expect(detectedScamCount([scan('Low', 1)])).toBe(0);
  });

  it('explains the score and scam type, then why, then the first safe action', () => {
    const text = voiceAlertText({ ...scan('High', 1), safeActions: ['Do not click', 'Call 901'] });
    const order = ['risk score 95 out of 100', 'delivery and customs fee scam', 'Why it is a scam: Phishing', 'Warning signs: Suspicious domain', 'What to do now: Do not click'];
    const at = order.map((part) => text.indexOf(part));
    expect(at.every((index) => index >= 0)).toBe(true);
    expect([...at].sort((x, y) => x - y)).toEqual(at);
    expect(text).not.toContain('Call 901');
  });
});
