import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  currentRiskScore,
  currentRiskStatus,
  parseWebhookResponse,
  shouldVoiceAlert,
  detectedScamCount,
  voiceAlertText,
  threatCategoryOf,
  verdictLabel,
  runScan,
  domainXray,
  sanitizeScanMessage,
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

describe('translated verdict labels', () => {
  it('shows risk and safe labels in both supported interface languages', () => {
    expect(verdictLabel('High', 'en')).toBe('High Risk');
    expect(verdictLabel('Low', 'en')).toBe('Safe');
    expect(verdictLabel('High', 'ar')).toBe('خطورة عالية');
    expect(verdictLabel('Low', 'ar')).toBe('آمن');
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

describe('saved live answers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });
  const reply = (body: unknown, ok = true) =>
    Promise.resolve({ ok, status: ok ? 200 : 500, text: () => Promise.resolve(JSON.stringify(body)) });

  it('answers the exact same message again from the saved live answer, without a new request', async () => {
    const fetchMock = vi.fn(() => reply([{ output: answer }]));
    vi.stubGlobal('fetch', fetchMock);
    const first = await runScan('Pay AED 14.50 now', 'en');
    const again = await runScan('Pay AED 14.50 now', 'en');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(again.engine).toBe('live');
    expect(again.riskScore).toBe(95);
    expect(again.id).not.toBe(first.id);
  });

  it('sends a new request for a new message or another language', async () => {
    const fetchMock = vi.fn(() => reply(answer));
    vi.stubGlobal('fetch', fetchMock);
    await runScan('Message one', 'en');
    await runScan('Message two', 'en');
    await runScan('Message one', 'ar');
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('does not reuse a cached answer across different user types or scan channels', async () => {
    const fetchMock = vi.fn(() => reply(answer));
    vi.stubGlobal('fetch', fetchMock);
    await runScan('Same message', 'en', { userType: 'Individual / Tourist', channel: 'SMS / Message' });
    await runScan('Same message', 'en', { userType: 'UAE SME & Trader', channel: 'SMS / Message' });
    await runScan('Same message', 'en', { userType: 'Individual / Tourist', channel: 'Screenshot / QR Code' });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('sends only sanitized message text and the selected metadata', async () => {
    const fetchMock = vi.fn((_url: RequestInfo | URL, _init?: RequestInit) => reply(answer));
    vi.stubGlobal('fetch', fetchMock);
    const message = `  First line\r\nSecond line ${'x'.repeat(400)}`;
    await runScan(message, 'ar', { userType: 'UAE SME & Trader', channel: 'Voice Call Transcript' });
    const request = fetchMock.mock.calls[0]?.[1];
    expect(request?.headers).toEqual({ 'Content-Type': 'application/json' });
    const body = JSON.parse(String(request?.body)) as Record<string, unknown>;
    expect(body).toEqual({
      message: sanitizeScanMessage(message),
      language: 'ar',
      user_type: 'UAE SME & Trader',
      channel: 'Voice Call Transcript',
    });
    expect((body['message'] as string).length).toBe(350);
    expect(body['message']).not.toMatch(/[\r\n]/);
  });

  it('caps Unicode messages at 350 characters', () => {
    expect(sanitizeScanMessage(`${'🔐'.repeat(400)}\nnext`)).toBe('🔐'.repeat(350));
  });

  it('never saves a built-in rules answer', async () => {
    const fetchMock = vi.fn(() => reply({ message: 'Error in workflow' }, false));
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await runScan('Message one', 'en')).engine).toBe('local');
    await runScan('Message one', 'en');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('domain and authority x-ray', () => {
  it('flags a link that does not end in .ae and names the verified portal', () => {
    const xray = domainXray(answer.user_message);
    expect(xray.links).toEqual([{ host: 'emiratespost-uae-verify.com', official: false }]);
    expect(xray.portal.domain).toBe('emiratespost.ae');
  });

  it('accepts .ae and .gov.ae addresses, but not a lookalike that only starts with one', () => {
    const links = domainXray('Go to https://www.uaepass.ae or tax.gov.ae, not uaepass.ae.kyc-update.net/login').links;
    expect(links).toEqual([
      { host: 'uaepass.ae', official: true },
      { host: 'tax.gov.ae', official: true },
      { host: 'uaepass.ae.kyc-update.net', official: false },
    ]);
  });

  it('picks the verified portal for each authority and the reporting portal otherwise', () => {
    const portal = (text: string) => domainXray(text).portal.domain;
    expect(portal('UAE PASS: verify at uaepass-kyc-update.net')).toBe('uaepass.ae');
    expect(portal('Salik: recharge your toll account at salik-pay.com')).toBe('salik.ae');
    expect(portal('RTA parking penalty: pay now')).toBe('rta.ae');
    expect(portal('UAE Central Bank: your bank account is frozen')).toBe('centralbank.ae');
    expect(portal('Bank KYC update required')).toBe('centralbank.ae');
    expect(portal('Dubai Police: unpaid fine')).toBe('dubaipolice.gov.ae');
    expect(portal('Police report: suspected online scam')).toBe('ecrime.ae');
    expect(portal('CID officer requires an immediate report')).toBe('ecrime.ae');
    expect(portal('Emirates Post courier delivery fee')).toBe('emiratespost.ae');
    expect(portal('DED trade license renewal')).toBe('invest.dubai.ae');
    expect(portal('FTA VAT penalty notice')).toBe('tax.gov.ae');
    expect(domainXray('You won a prize')).toMatchObject({ portal: { domain: 'ecrime.ae' }, portalMatched: false, links: [] });
  });
});

describe('expat voice shield languages', () => {
  const high: ScanRecord = { ...parseWebhookResponse(answer, 'x'), id: 'v', timestamp: 0, language: 'en', engine: 'live' };

  it('speaks the warning and safe steps in Hindi, Urdu and Tagalog', () => {
    expect(voiceAlertText(high, 'hi')).toContain('सावधान! यह एक उच्च जोखिम वाला यूएई साइबर घोटाला है।');
    expect(voiceAlertText(high, 'ur')).toContain('خبردار! یہ متحدہ عرب امارات کا زیادہ خطرے والا سائبر فراڈ ہے۔');
    expect(voiceAlertText(high, 'tl')).toContain('Babala! Ito ay isang high-risk UAE cyber scam.');
    for (const lang of ['hi', 'ur', 'tl', 'ar'] as const) {
      expect(voiceAlertText(high, lang)).toContain('95');
      expect(voiceAlertText(high, lang)).toContain('901');
    }
  });

  it('uses the medium-risk wording and real score for each expat language', () => {
    const medium: ScanRecord = { ...high, riskLevel: 'Medium', riskScore: 55 };
    expect(voiceAlertText(medium, 'hi')).toContain('मध्यम जोखिम वाला');
    expect(voiceAlertText(medium, 'ur')).toContain('درمیانہ خطرے والا');
    expect(voiceAlertText(medium, 'tl')).toContain('medium-risk UAE cyber scam');
    for (const lang of ['hi', 'ur', 'tl'] as const) expect(voiceAlertText(medium, lang)).toContain('55');
  });

  it('keeps the full explanation in the language of the scan', () => {
    expect(voiceAlertText(high, 'en')).toBe(voiceAlertText(high));
  });
});
