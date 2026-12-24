import { Language } from '@/types';

/** The fake payment link inside the built-in sample QR poster. */
export const SAMPLE_QR_LINK = 'https://rta-parking-fines-uae.com/pay?ref=DXB48213';

const MAX_SIDE = 1600;
const TEXT_LIMIT = 500;
const OCR_TIMEOUT_MS = 25000;

/** Draws an uploaded PNG, JPG or WEBP onto a canvas, scaled down when very large. */
export async function imageToCanvas(file: Blob): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('This file could not be opened as an image.'));
      image.src = url;
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** A fake "pay your parking fine" poster with a real, scannable QR code, drawn in the browser. */
export async function createSampleQrCanvas(): Promise<HTMLCanvasElement> {
  const QRCode = (await import('qrcode')).default;
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, SAMPLE_QR_LINK, { width: 380, margin: 2 });

  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot draw the sample image.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, canvas.width, 110);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('RTA DUBAI PARKING', 360, 70);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText('UNPAID PARKING FINE AED 150', 360, 180);
  ctx.font = '28px Arial, sans-serif';
  ctx.fillText('Scan this QR code to pay within 24 hours', 360, 235);
  ctx.fillText('or your vehicle will be impounded', 360, 275);
  ctx.drawImage(qr, 170, 320, 380, 380);
  ctx.font = '26px Arial, sans-serif';
  ctx.fillText('Pay now with your bank card', 360, 770);
  return canvas;
}

interface QrResult {
  link: string;
  /** Canvas without the QR code, so its squares are not misread as letters */
  textCanvas: HTMLCanvasElement;
}

async function readQr(canvas: HTMLCanvasElement): Promise<QrResult | null> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const jsQR = (await import('jsqr')).default;
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const found = jsQR(pixels.data, pixels.width, pixels.height, { inversionAttempts: 'attemptBoth' });
  const link = found?.data.trim();
  if (!found || !link) return null;

  const corners = Object.values({
    a: found.location.topLeftCorner,
    b: found.location.topRightCorner,
    c: found.location.bottomLeftCorner,
    d: found.location.bottomRightCorner,
  });
  const xs = corners.map((corner) => corner.x);
  const ys = corners.map((corner) => corner.y);
  const pad = 12;
  const left = Math.min(...xs) - pad;
  const top = Math.min(...ys) - pad;
  const textCanvas = document.createElement('canvas');
  textCanvas.width = canvas.width;
  textCanvas.height = canvas.height;
  const textCtx = textCanvas.getContext('2d');
  if (textCtx) {
    textCtx.drawImage(canvas, 0, 0);
    const corner = ctx.getImageData(Math.max(0, Math.round(left)), Math.max(0, Math.round(top)), 1, 1).data;
    textCtx.fillStyle = `rgb(${corner[0] ?? 255}, ${corner[1] ?? 255}, ${corner[2] ?? 255})`;
    textCtx.fillRect(left, top, Math.max(...xs) - left + pad, Math.max(...ys) - top + pad);
  }
  return { link, textCanvas };
}

async function readText(canvas: HTMLCanvasElement, language: Language): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const { createWorker } = await import('tesseract.js');
    const run = (async () => {
      const worker = await createWorker(language === 'ar' ? ['eng', 'ara'] : ['eng']);
      try {
        return (await worker.recognize(canvas)).data.text;
      } finally {
        await worker.terminate();
      }
    })();
    const timeout = new Promise<string>((resolve) => {
      timer = setTimeout(() => resolve(''), OCR_TIMEOUT_MS);
    });
    return await Promise.race([run, timeout]);
  } catch (error) {
    console.error('[Kural Kavasam] Reading text from the image failed.', error);
    return '';
  } finally {
    clearTimeout(timer);
  }
}

/** Tidies text read from an image; scraps too short to be a message count as nothing. */
export function cleanImageText(text: string): string {
  const tidy = text.replace(/\s+/g, ' ').trim();
  const letters = tidy.match(/\p{L}/gu)?.length ?? 0;
  return letters < 12 ? '' : tidy.slice(0, TEXT_LIMIT);
}

/** The message sent for a scan of an image; empty when the image held nothing readable. */
export function buildImageMessage(qr: string | null, text: string, language: Language): string {
  const ar = language === 'ar';
  const parts = [
    qr && `${ar ? 'رمز QR للدفع في لقطة شاشة يقود إلى' : 'Payment QR code in a screenshot links to'}: ${qr}`,
    text && `${ar ? 'النص في الصورة' : 'Text in the image'}: ${text}`,
  ];
  return parts.filter(Boolean).join('\n');
}

export interface ImageScanInput {
  message: string;
  previewUrl: string;
  qrLink: string | null;
}

/** Reads the QR code link and the visible text out of an image, ready to be scanned. */
export async function readImageForScan(source: Blob | 'sample', language: Language): Promise<ImageScanInput> {
  const canvas = source === 'sample' ? await createSampleQrCanvas() : await imageToCanvas(source);
  const qr = await readQr(canvas);
  const qrLink = qr?.link ?? null;
  const text = await readText(qr?.textCanvas ?? canvas, language);
  return {
    message: buildImageMessage(qrLink, cleanImageText(text), language),
    previewUrl: canvas.toDataURL('image/jpeg', 0.7),
    qrLink,
  };
}
