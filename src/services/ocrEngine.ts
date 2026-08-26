import { createWorker } from 'tesseract.js';

export interface OcrResult {
  text: string;
  confidence: number;
  lines: string[];
}

export type OcrProgressCallback = (progress: { status: string; progress: number }) => void;

/**
 * Perform client-side OCR on an image data URL or Blob
 */
export async function performOcr(
  imageSource: string | Blob | HTMLCanvasElement,
  language: string = 'eng',
  onProgress?: OcrProgressCallback
): Promise<OcrResult> {
  const worker = await createWorker(language, 1, {
    logger: m => {
      if (onProgress && m.status) {
        onProgress({
          status: m.status,
          progress: typeof m.progress === 'number' ? Math.round(m.progress * 100) : 0
        });
      }
    }
  });

  try {
    const ret = await worker.recognize(imageSource);
    const text = ret.data.text;
    const confidence = ret.data.confidence;
    const lines = ret.data.lines ? ret.data.lines.map(l => l.text.trim()).filter(Boolean) : text.split('\n');

    await worker.terminate();

    return {
      text,
      confidence,
      lines,
    };
  } catch (err) {
    await worker.terminate();
    throw err;
  }
}
