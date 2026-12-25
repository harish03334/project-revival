import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MainDashboard } from '@/components/MainDashboard';
import { speechService } from '@/services/speechService';
import { parseWebhookResponse, type ScanRecord, type VoiceLanguage } from '@/services/scanService';

const { runScan } = vi.hoisted(() => ({ runScan: vi.fn() }));
vi.mock('@/services/scanService', async (original) => ({
  ...await original<typeof import('@/services/scanService')>(), runScan,
}));
vi.mock('@/services/imageScanService', () => ({ readImageForScan: vi.fn() }));
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.restoreAllMocks(); });

Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() });

const source = parseWebhookResponse({
  user_message: 'Suspicious payment message',
  risk_level: 'High',
  risk_score: 95,
  reason: 'It asks for an OTP.',
  warning_indicators: ['Urgent payment request'],
  safe_actions: ['Do not click the link.'],
}, 'test');

const DashboardHarness = () => {
  const [voiceShieldLanguage, setVoiceShieldLanguage] = useState<VoiceLanguage | null>(null);
  return (
    <MainDashboard
      language="en"
      voiceShieldLanguage={voiceShieldLanguage}
      onVoiceShieldLanguageChange={setVoiceShieldLanguage}
      scans={[]}
      recentSessionScans={[]}
      onScanCompleted={vi.fn()}
      setCurrentTab={vi.fn()}
      onOpenSource={vi.fn()}
      onClearHistory={vi.fn()}
    />
  );
};

describe('Expat Voice Shield selection', () => {
  it('uses the selected translated voice for subsequent scans, including a safe result', async () => {
    let scanNumber = 0;
    runScan.mockImplementation(() => {
      scanNumber += 1;
      const safe = scanNumber > 1;
      return Promise.resolve({
        ...source,
        id: `voice-scan-${scanNumber}`,
        timestamp: scanNumber,
        riskLevel: safe ? 'Low' : 'High',
        riskScore: safe ? 5 : 95,
        language: 'en',
        engine: 'live',
      } satisfies ScanRecord);
    });
    vi.spyOn(speechService, 'isRecognitionSupported').mockReturnValue(false);
    vi.spyOn(speechService, 'resolveVoiceLanguage').mockImplementation((lang) => lang);
    vi.spyOn(speechService, 'speak').mockImplementation((_text, _lang, onStart) => {
      onStart?.();
      return true;
    });
    vi.spyOn(speechService, 'stopSpeaking').mockImplementation(() => {});

    render(<DashboardHarness />);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Fake Emirates Post Fee' })));
    await screen.findByTestId('verdict-card');
    await waitFor(() => expect(speechService.speak).toHaveBeenCalledTimes(1));
    expect(speechService.speak).toHaveBeenLastCalledWith(
      expect.stringContaining('risk score 95 out of 100'),
      'en',
      expect.any(Function),
      expect.any(Function),
    );

    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी (Hindi)' }));
    expect(speechService.speak).toHaveBeenLastCalledWith(
      expect.stringContaining('सावधान!'),
      'hi',
      expect.any(Function),
      expect.any(Function),
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'A safe bank notice' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Send Analysis' })));
    await waitFor(() => expect(runScan).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(speechService.speak).toHaveBeenCalledTimes(3));
    expect(speechService.speak).toHaveBeenLastCalledWith(
      expect.stringContaining('जांच का परिणाम'),
      'hi',
      expect.any(Function),
      expect.any(Function),
    );
  });
});