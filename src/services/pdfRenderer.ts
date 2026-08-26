import * as pdfjsLib from 'pdfjs-dist';
import { PageInfo, PageRotation } from '../types/pdf';

// Configure worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface RenderedPageResult {
  pageNumber: number;
  width: number;
  height: number;
  textContent: string;
}

/**
 * Load PDF Document into PDF.js
 */
export async function loadPdfJsDocument(pdfBytes: Uint8Array): Promise<pdfjsLib.PDFDocumentProxy> {
  const loadingTask = pdfjsLib.getDocument({
    data: pdfBytes.slice(),
    useSystemFonts: true,
  });
  return await loadingTask.promise;
}

/**
 * Extract all pages info and full text content
 */
export async function extractPdfPagesInfo(pdfBytes: Uint8Array): Promise<PageInfo[]> {
  const pdfDoc = await loadPdfJsDocument(pdfBytes);
  const numPages = pdfDoc.numPages;
  const pages: PageInfo[] = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const textContentObj = await page.getTextContent();
    const text = textContentObj.items
      .map((item: any) => item.str)
      .join(' ');

    pages.push({
      pageNumber: i,
      width: viewport.width,
      height: viewport.height,
      rotation: (page.rotate as PageRotation) || 0,
      text: text,
    });
  }

  return pages;
}

/**
 * Render a specific page onto an HTMLCanvasElement
 */
export async function renderPageToCanvas(
  pdfBytes: Uint8Array,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number = 1.0,
  rotationAngle: number = 0
): Promise<{ width: number; height: number }> {
  const pdfDoc = await loadPdfJsDocument(pdfBytes);
  const page = await pdfDoc.getPage(pageNumber);

  const totalRotation = (page.rotate + rotationAngle) % 360;
  const viewport = page.getViewport({ scale, rotation: totalRotation });

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(viewport.width * dpr);
  canvas.height = Math.floor(viewport.height * dpr);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Could not obtain canvas 2D context');

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const renderContext = {
    canvasContext: ctx,
    viewport: viewport,
  };

  await page.render(renderContext).promise;
  return { width: viewport.width, height: viewport.height };
}

/**
 * Generate a thumbnail data URL for a given page
 */
export async function generatePageThumbnail(
  pdfBytes: Uint8Array,
  pageNumber: number,
  thumbWidth: number = 180
): Promise<string> {
  try {
    const pdfDoc = await loadPdfJsDocument(pdfBytes);
    const page = await pdfDoc.getPage(pageNumber);
    const unscaledViewport = page.getViewport({ scale: 1 });
    const scale = thumbWidth / unscaledViewport.width;
    const viewport = page.getViewport({ scale });

    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = viewport.width;
    offscreenCanvas.height = viewport.height;
    const ctx = offscreenCanvas.getContext('2d');
    if (!ctx) return '';

    await page.render({
      canvasContext: ctx,
      viewport: viewport
    }).promise;

    return offscreenCanvas.toDataURL('image/jpeg', 0.85);
  } catch (err) {
    console.warn('Thumbnail generation warning:', err);
    return '';
  }
}

/**
 * Extract all text as markdown / plain string
 */
export async function extractAllTextFromPdf(pdfBytes: Uint8Array): Promise<string> {
  const pdfDoc = await loadPdfJsDocument(pdfBytes);
  const total = pdfDoc.numPages;
  const textBlocks: string[] = [];

  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i);
    const textObj = await page.getTextContent();
    const pageText = textObj.items.map((item: any) => item.str).join(' ');
    textBlocks.push(`### Page ${i}\n\n${pageText}\n`);
  }

  return textBlocks.join('\n---\n\n');
}
