import { describe, expect, it } from 'vitest';
import {
  currentRiskScore,
  currentRiskStatus,
  parseWebhookResponse,
  shouldVoiceAlert,
  unreadAlertCount,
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

  it('speaks automatically from risk score 40 upwards', () => {
    expect(shouldVoiceAlert(39)).toBe(false);
    expect(shouldVoiceAlert(40)).toBe(true);
    expect(shouldVoiceAlert(95)).toBe(true);
  });

  it('counts only High and Medium scans made since the timeline was last opened', () => {
    const scans = [scan('High', 300), scan('Low', 250), scan('Medium', 200), scan('High', 100)];
    expect(unreadAlertCount(scans, 150)).toBe(2);
    expect(unreadAlertCount(scans, 0)).toBe(3);
    expect(unreadAlertCount(scans, 300)).toBe(0);
  });
});
