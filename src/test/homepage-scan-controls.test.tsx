import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MainDashboard } from '@/components/MainDashboard';
import { KnowledgeCentre } from '@/components/KnowledgeCentre';
import { parseWebhookResponse, type ScanRecord } from '@/services/scanService';

const { runScan } = vi.hoisted(() => ({ runScan: vi.fn() }));
vi.mock('@/services/scanService', async (original) => ({
  ...await original<typeof import('@/services/scanService')>(), runScan,
}));
const { readImageForScan } = vi.hoisted(() => ({ readImageForScan: vi.fn() }));
vi.mock('@/services/imageScanService', () => ({ readImageForScan }));
vi.mock('@/components/VerdictCard', () => ({ VerdictCard: ({ autoSpeak }: { autoSpeak: boolean }) => <div data-testid="automatic-voice">{String(autoSpeak)}</div> }));
vi.mock('@/services/speechService', () => ({ speechService: { isRecognitionSupported: () => false } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() });

const labels = ['Fake Emirates Post Fee', 'Fake UAE Pass Alert', 'Fake Dubai Police Fine', 'Simulate Phone Call (Phase 2 Call Guardian)', 'Safe Bank Notification'];
const arabicLabels = ['رسوم بريد الإمارات المزيفة', 'تنبيه UAE PASS المزيف', 'غرامة شرطة دبي المزيفة', 'محاكاة مكالمة هاتفية (حارس المكالمات - المرحلة 2)', 'إشعار بنكي آمن'];
const businessLabels = ['Fake DED Trade License Renewal', 'Fake FTA VAT Penalty Link', 'Supplier IBAN Change Fraud (BEC)'];
const arabicBusinessLabels = ['تجديد الرخصة التجارية المزيف', 'رابط غرامة ضريبة القيمة المضافة المزيف', 'احتيال تغيير آيبان المورّد'];
const scan: ScanRecord = {
  ...parseWebhookResponse({ risk_score: 95, risk_level: 'High' }, 'test'),
  id: 'new-scan', timestamp: 1, language: 'en', engine: 'live',
};
function openDashboard(scans: ScanRecord[] = [], recentSessionScans: ScanRecord[] = [], onClearHistory: () => void = vi.fn(), language: 'en' | 'ar' = 'en') {
  return render(<MainDashboard language={language} voiceShieldLanguage={null} onVoiceShieldLanguageChange={vi.fn()} scans={scans} recentSessionScans={recentSessionScans} onScanCompleted={vi.fn()} setCurrentTab={vi.fn()} onOpenSource={vi.fn()} onClearHistory={onClearHistory} />);
}

describe('homepage scan protection', () => {
  it('sends manually entered text with individual and message metadata', async () => {
    runScan.mockResolvedValue(scan);
    openDashboard();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'A suspicious bank message' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Send Analysis' })));
    expect(runScan).toHaveBeenCalledWith('A suspicious bank message', 'en', {
      userType: 'Individual / Tourist',
      channel: 'SMS / Message',
    });
  });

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
    const channel = label.startsWith('Simulate Phone Call') ? 'Voice Call Transcript' : 'SMS / Message';
    expect(runScan).toHaveBeenCalledWith(input.value, 'en', {
      userType: 'Individual / Tourist',
      channel,
    });
  });

  it('offers the three business quick tests in UAE SME & Business Shield mode', async () => {
    runScan.mockResolvedValue(scan);
    openDashboard();
    for (const label of businessLabels) expect(screen.queryByRole('button', { name: label })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'UAE SME & Business Shield' }));
    for (const label of labels) expect(screen.queryByRole('button', { name: label })).toBeNull();
    for (const label of businessLabels) {
      await act(async () => fireEvent.click(screen.getByRole('button', { name: label })));
      const input = screen.getByRole('textbox') as HTMLInputElement;
      expect(runScan).toHaveBeenLastCalledWith(input.value, 'en', {
        userType: 'UAE SME & Trader',
        channel: 'SMS / Message',
      });
    }
    expect(runScan).toHaveBeenCalledTimes(3);
    fireEvent.click(screen.getByRole('button', { name: 'Individual / Tourist Shield' }));
    for (const label of labels) expect(screen.getByRole('button', { name: label })).toBeEnabled();
  });

  it('switches dashboard headings and every quick test to Arabic without changing the horizontal layout', () => {
    openDashboard([], [], vi.fn(), 'ar');
    expect(screen.getByText('احمِ نفسك من')).toBeInTheDocument();
    expect(screen.getByTestId('live-status-badge')).toHaveTextContent('تم إعداد نقطة n8n للفحص');
    for (const label of arabicLabels) expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'درع الشركات الصغيرة والأعمال' }));
    for (const label of arabicLabels) expect(screen.queryByRole('button', { name: label })).toBeNull();
    for (const label of arabicBusinessLabels) expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
  });

  it('shows the same translated service-status badge in the Knowledge Centre', () => {
    const view = render(<KnowledgeCentre language="en" />);
    expect(screen.getByTestId('knowledge-status-badge')).toHaveTextContent(
      'Live n8n Endpoint Configured · Pinecone RAG Preview · Phase 2 Call Guardian Preview',
    );
    view.rerender(<KnowledgeCentre language="ar" />);
    expect(screen.getByTestId('knowledge-status-badge')).toHaveTextContent('تم إعداد نقطة n8n للفحص');
    expect(screen.getByRole('heading', { name: 'مركز المعرفة السيبرانية في دولة الإمارات' })).toBeInTheDocument();
  });

  it('shows only current-session scans in Recent Activity and clears that strip', () => {
    const previousSession = { ...scan, id: 'old', userMessage: 'Old leftover scan' };
    const currentSession = { ...scan, id: 'current', userMessage: 'Current session live scan' };
    const clearHistory = vi.fn();
    openDashboard([previousSession], [currentSession], clearHistory);

    expect(screen.queryByText('Old leftover scan')).not.toBeInTheDocument();
    expect(screen.getByText('Current session live scan')).toBeInTheDocument();
    expect(screen.getByText('Live knowledge check')).toBeInTheDocument();
    expect(screen.getByText(/Risk 95%/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear History' }));
    expect(clearHistory).toHaveBeenCalledOnce();
  });

  it('scans what was read out of an uploaded image', async () => {
    runScan.mockResolvedValue(scan);
    readImageForScan.mockResolvedValue({ message: 'Payment QR code in a screenshot links to: https://fake.example', previewUrl: 'data:,', qrLink: 'https://fake.example' });
    openDashboard();
    const file = new File(['x'], 'qr.png', { type: 'image/png' });
    await act(async () => fireEvent.change(screen.getByLabelText('Upload screenshot or QR image'), { target: { files: [file] } }));
    expect(readImageForScan).toHaveBeenCalledWith(file, 'en');
    expect(runScan).toHaveBeenCalledWith('Payment QR code in a screenshot links to: https://fake.example', 'en', {
      userType: 'Individual / Tourist',
      channel: 'Screenshot / QR Code',
    });
  });

  it('does not scan an image with no QR code or readable text', async () => {
    readImageForScan.mockResolvedValue({ message: '', previewUrl: 'data:,', qrLink: null });
    openDashboard();
    await act(async () => fireEvent.change(screen.getByLabelText('Upload screenshot or QR image'), { target: { files: [new File(['x'], 'blank.png', { type: 'image/png' })] } }));
    expect(runScan).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('No QR code or readable text was found in this image.');
  });
});
