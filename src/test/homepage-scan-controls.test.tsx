import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MainDashboard } from '@/components/MainDashboard';
import { parseWebhookResponse, type ScanRecord } from '@/services/scanService';

const { runScan } = vi.hoisted(() => ({ runScan: vi.fn() }));
vi.mock('@/services/scanService', async (original) => ({
  ...await original<typeof import('@/services/scanService')>(), runScan,
}));
vi.mock('@/components/VerdictCard', () => ({ VerdictCard: ({ autoSpeak }: { autoSpeak: boolean }) => <div data-testid="automatic-voice">{String(autoSpeak)}</div> }));
vi.mock('@/services/speechService', () => ({ speechService: { isRecognitionSupported: () => false } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() });

const labels = ['Fake Emirates Post Fee', 'Fake UAE Pass Alert', 'Fake Central Bank KYC', 'Fake Dubai Police Fine', 'Safe Bank Notification'];
const scan: ScanRecord = {
  ...parseWebhookResponse({ risk_score: 95, risk_level: 'High' }, 'test'),
  id: 'new-scan', timestamp: 1, language: 'en', engine: 'live',
};
function openDashboard() {
  return render(<MainDashboard language="en" scans={[]} onScanCompleted={vi.fn()} setCurrentTab={vi.fn()} onOpenSource={vi.fn()} />);
}

describe('homepage scan protection', () => {
  it('blocks Send, all five chips and Enter submissions until the scan finishes', async () => {
    let finish!: (value: ScanRecord) => void;
    runScan.mockImplementation(() => new Promise<ScanRecord>((resolve) => { finish = resolve; }));
    openDashboard();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Check this message' } });
    const send = screen.getByRole('button', { name: 'Send Analysis' });
    // Same render: the synchronous lock must also protect repeated Enter presses.
    act(() => {
      fireEvent.keyDown(input, { key: 'Enter' });
      fireEvent.keyDown(input, { key: 'Enter' });
    });
    expect(runScan).toHaveBeenCalledTimes(1);
    expect(send).toBeDisabled();
    for (const label of labels) {
      const chip = screen.getByRole('button', { name: label });
      expect(chip).toBeDisabled();
      fireEvent.click(chip);
    }
    fireEvent.click(send);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(runScan).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Analyzing via UAE Knowledge Base...');
    await act(async () => finish(scan));
    expect(send).toBeEnabled();
    for (const label of labels) expect(screen.getByRole('button', { name: label })).toBeEnabled();
    expect(screen.getByTestId('automatic-voice')).toHaveTextContent('true');
  });

  it.each(labels)('%s starts a scan with its message and current language', async (label) => {
    runScan.mockResolvedValue(scan);
    openDashboard();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: label })));
    expect(runScan).toHaveBeenCalledTimes(1);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value.length).toBeGreaterThan(0);
    expect(runScan).toHaveBeenCalledWith(input.value, 'en');
  });
});
