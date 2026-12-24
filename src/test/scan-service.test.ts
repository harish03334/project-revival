import { describe, expect, it } from 'vitest';
import {
  currentSafetyScore,
  parseWebhookResponse,
  safetyScoreFromRisk,
  safetyStatus,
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

describe('safety score', () => {
  it('is 100 minus the risk score: risk 95 gives 5% and high risk', () => {
    expect(safetyScoreFromRisk(95)).toBe(5);
    expect(safetyStatus(5)).toBe('danger');
  });

  it('is 100% and very safe before any scan', () => {
    expect(currentSafetyScore([])).toBe(100);
    expect(safetyStatus(100)).toBe('safe');
  });

  it('follows the latest scan', () => {
    expect(currentSafetyScore([record(95), record(10)])).toBe(5);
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
