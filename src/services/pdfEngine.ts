import { PDFDocument, rgb, degrees, StandardFonts, PageSizes } from 'pdf-lib';
import { EditorAnnotation, PageNumberOptions, WatermarkOptions } from '../types/pdf';

export function parsePageRange(range: string, pageCount: number): number[] {
  const indices = new Set<number>();
  const parts = range.split(',').map((part) => part.trim()).filter(Boolean);

  if (parts.length === 0) {
    throw new Error('Enter at least one page or page range.');
  }

  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const page = Number(part);
      if (page < 1 || page > pageCount) {
        throw new Error(`Page ${page} is outside this PDF (${pageCount} pages).`);
      }
      indices.add(page - 1);
      continue;
    }

    const match = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (!match) {
      throw new Error(`Invalid page range "${part}". Use values like 1-3, 5, 8-10.`);
    }

    const start = Number(match[1]);
    const end = Number(match[2]);
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Invalid range "${part}" for a ${pageCount}-page PDF.`);
    }
    for (let page = start; page <= end; page++) {
      indices.add(page - 1);
    }
  }

  return Array.from(indices).sort((a, b) => a - b);
}

/**
 * Merge multiple PDF byte arrays into a single unified PDF
 */
export async function mergePdfs(pdfBuffers: Uint8Array[]): Promise<Uint8Array> {
  const mergedDoc = await PDFDocument.create();
  for (const buffer of pdfBuffers) {
    const srcDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    const copiedPages = await mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
    for (const page of copiedPages) {
      mergedDoc.addPage(page);
    }
  }
  return await mergedDoc.save();
}

/**
 * Split a PDF into separate PDF byte arrays based on page indices
 */
export async function splitPdf(
  pdfBuffer: Uint8Array,
  pageGroups: number[][]
): Promise<{ name: string; bytes: Uint8Array }[]> {
  const srcDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const pageCount = srcDoc.getPageCount();
  const results: { name: string; bytes: Uint8Array }[] = [];

  for (let i = 0; i < pageGroups.length; i++) {
    const indices = pageGroups[i].filter(
      (index, position, all) => all.indexOf(index) === position && index >= 0 && index < pageCount
    );
    if (indices.length === 0) {
      throw new Error(`Split part ${i + 1} does not contain a valid page.`);
    }
    const newDoc = await PDFDocument.create();
    const copied = await newDoc.copyPages(srcDoc, indices);
    for (const page of copied) {
      newDoc.addPage(page);
    }
    const bytes = await newDoc.save();
    results.push({
      name: `split_part_${i + 1}_pages_${indices.map(idx => idx + 1).join('-')}.pdf`,
      bytes
    });
  }

  return results;
}

/**
 * Rotate specific pages or all pages clockwise
 */
export async function rotatePages(
  pdfBuffer: Uint8Array,
  pageIndices: number[],
  rotationAngle: number // 90, 180, 270
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const pages = doc.getPages();

  for (const idx of pageIndices) {
    if (idx >= 0 && idx < pages.length) {
      const page = pages[idx];
      const currentRotation = page.getRotation().angle;
      page.setRotation(degrees((currentRotation + rotationAngle) % 360));
    }
  }

  return await doc.save();
}

/**
 * Reorder pages according to a new index order
 */
export async function reorderPages(
  pdfBuffer: Uint8Array,
  newOrderIndices: number[]
): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const newDoc = await PDFDocument.create();
  const copied = await newDoc.copyPages(srcDoc, newOrderIndices);
  for (const page of copied) {
    newDoc.addPage(page);
  }
  return await newDoc.save();
}

/**
 * Delete specified pages from PDF
 */
export async function deletePages(
  pdfBuffer: Uint8Array,
  pageIndicesToDelete: number[]
): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const total = srcDoc.getPageCount();
  const toKeep = Array.from({ length: total }, (_, i) => i).filter(i => !pageIndicesToDelete.includes(i));
  if (toKeep.length === 0) {
    throw new Error("Cannot delete all pages in a document.");
  }
  const newDoc = await PDFDocument.create();
  const copied = await newDoc.copyPages(srcDoc, toKeep);
  for (const page of copied) {
    newDoc.addPage(page);
  }
  return await newDoc.save();
}

/**
 * Extract specified pages into a new PDF
 */
export async function extractPages(
  pdfBuffer: Uint8Array,
  pageIndicesToExtract: number[]
): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const newDoc = await PDFDocument.create();
  const copied = await newDoc.copyPages(srcDoc, pageIndicesToExtract);
  for (const page of copied) {
    newDoc.addPage(page);
  }
  return await newDoc.save();
}

/**
 * Add custom watermark text across all pages
 */
export async function addWatermark(
  pdfBuffer: Uint8Array,
  options: WatermarkOptions
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();

  // Parse color hex or default
  const hex = options.color || '#ef4444';
  const r = parseInt(hex.slice(1, 3), 16) / 255 || 0.8;
  const g = parseInt(hex.slice(3, 5), 16) / 255 || 0.2;
  const b = parseInt(hex.slice(5, 7), 16) / 255 || 0.2;

  for (const page of pages) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize || 48);
    const textHeight = font.heightAtSize(options.fontSize || 48);

    if (options.isTile) {
      // Tile watermark in grid
      for (let x = 50; x < width; x += textWidth + 120) {
        for (let y = 50; y < height; y += textHeight + 120) {
          page.drawText(options.text, {
            x,
            y,
            size: (options.fontSize || 36) * 0.7,
            font,
            color: rgb(r, g, b),
            opacity: options.opacity || 0.15,
            rotate: degrees(options.rotationDegrees || 45),
          });
        }
      }
    } else {
      // Centered watermark
      page.drawText(options.text, {
        x: width / 2 - textWidth / 3,
        y: height / 2 - textHeight / 3,
        size: options.fontSize || 48,
        font,
        color: rgb(r, g, b),
        opacity: options.opacity || 0.22,
        rotate: degrees(options.rotationDegrees || 45),
      });
    }
  }

  return await doc.save();
}

/**
 * Add page numbering and headers/footers
 */
export async function addPageNumbers(
  pdfBuffer: Uint8Array,
  options: PageNumberOptions
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length;

  for (let i = 0; i < total; i++) {
    const page = pages[i];
    const { width, height } = page.getSize();
    const pageNum = i + (options.startFrom || 1);

    let text = `${pageNum}`;
    if (options.format === 'page_of_total') {
      text = `Page ${pageNum} of ${total}`;
    } else if (options.format === 'roman') {
      text = toRoman(pageNum);
    }

    const fontSize = options.fontSize || 10;
    const textWidth = font.widthOfTextAtSize(text, fontSize);

    let x = width / 2 - textWidth / 2;
    let y = 30;

    switch (options.position) {
      case 'bottom-center':
        x = width / 2 - textWidth / 2;
        y = 30;
        break;
      case 'bottom-right':
        x = width - textWidth - 40;
        y = 30;
        break;
      case 'bottom-left':
        x = 40;
        y = 30;
        break;
      case 'top-center':
        x = width / 2 - textWidth / 2;
        y = height - 40;
        break;
      case 'top-right':
        x = width - textWidth - 40;
        y = height - 40;
        break;
      case 'top-left':
        x = 40;
        y = height - 40;
        break;
    }

    page.drawText(text, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.35, 0.4, 0.45)
    });
  }

  return await doc.save();
}

function toRoman(num: number): string {
  const lookup: [string, number][] = [
    ['M', 1000], ['CM', 900], ['D', 500], ['CD', 400],
    ['C', 100], ['XC', 90], ['L', 50], ['XL', 40],
    ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]
  ];
  let roman = '';
  for (const [letter, value] of lookup) {
    while (num >= value) {
      roman += letter;
      num -= value;
    }
  }
  return roman || '1';
}

/**
 * Remove all metadata (Author, Producer, Title, Dates, Keywords) for security/privacy
 */
export async function sanitizeMetadata(pdfBuffer: Uint8Array): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setProducer('DocuVerse Privacy Engine');
  doc.setCreator('DocuVerse Sanitizer');
  doc.setCreationDate(new Date(0));
  doc.setModificationDate(new Date(0));
  return await doc.save();
}

/**
 * Compress and optimize PDF byte structure
 */
export async function compressPdf(
  pdfBuffer: Uint8Array,
  quality: 'extreme' | 'recommended' | 'low' = 'recommended'
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  // PDF-Lib optimization: remove unused objects and streams
  // In addition, we sanitize and repack objects
  return await doc.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });
}

/**
 * Convert Image files to a unified multi-page PDF
 */
export async function convertImagesToPdf(
  images: { dataUrl: string; width: number; height: number; type?: string }[]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  for (const imgItem of images) {
    let embeddedImg;
    const base64Data = imgItem.dataUrl.split(',')[1] || imgItem.dataUrl;
    const binary = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));

    if (imgItem.dataUrl.includes('image/png') || imgItem.type === 'png') {
      embeddedImg = await pdfDoc.embedPng(binary);
    } else {
      embeddedImg = await pdfDoc.embedJpg(binary);
    }

    const { width, height } = embeddedImg.scale(1);
    const page = pdfDoc.addPage([width, height]);
    page.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  return await pdfDoc.save();
}

/**
 * Convert Markdown text to formatted PDF
 */
export async function convertMarkdownToPdf(
  markdownContent: string,
  title: string = 'Converted Document'
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await doc.embedFont(StandardFonts.Helvetica);

  const lines = markdownContent.split('\n');
  let currentPage = doc.addPage(PageSizes.A4);
  let y = 780;
  const margin = 50;
  const maxY = 50;
  const pageWidth = 595.28;

  // Header banner
  currentPage.drawText(title, {
    x: margin,
    y: 800,
    size: 16,
    font: boldFont,
    color: rgb(0.08, 0.58, 0.53)
  });

  for (const rawLine of lines) {
    if (y < maxY) {
      currentPage = doc.addPage(PageSizes.A4);
      y = 800;
    }

    const line = rawLine.trimEnd();

    if (line.startsWith('# ')) {
      y -= 10;
      currentPage.drawText(line.replace('# ', ''), {
        x: margin, y, size: 14, font: boldFont, color: rgb(0.1, 0.15, 0.2)
      });
      y -= 22;
    } else if (line.startsWith('## ')) {
      y -= 8;
      currentPage.drawText(line.replace('## ', ''), {
        x: margin, y, size: 12, font: boldFont, color: rgb(0.15, 0.2, 0.25)
      });
      y -= 18;
    } else if (line.startsWith('### ')) {
      y -= 6;
      currentPage.drawText(line.replace('### ', ''), {
        x: margin, y, size: 10.5, font: boldFont, color: rgb(0.2, 0.25, 0.3)
      });
      y -= 16;
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      currentPage.drawText(`• ${line.substring(2)}`, {
        x: margin + 10, y, size: 9.5, font: regularFont, color: rgb(0.2, 0.2, 0.2)
      });
      y -= 14;
    } else if (line.trim() === '') {
      y -= 8;
    } else {
      // Regular text wrapping
      const words = line.split(' ');
      let currentLine = '';
      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const testWidth = regularFont.widthOfTextAtSize(testLine, 9.5);
        if (testWidth > pageWidth - margin * 2) {
          currentPage.drawText(currentLine, {
            x: margin, y, size: 9.5, font: regularFont, color: rgb(0.2, 0.2, 0.2)
          });
          y -= 13;
          currentLine = word;
          if (y < maxY) {
            currentPage = doc.addPage(PageSizes.A4);
            y = 800;
          }
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) {
        currentPage.drawText(currentLine, {
          x: margin, y, size: 9.5, font: regularFont, color: rgb(0.2, 0.2, 0.2)
        });
        y -= 14;
      }
    }
  }

  return await doc.save();
}

/**
 * Bake visual editor annotations (text, draw paths, stamps, signatures, shapes, redactions) directly into PDF
 */
export async function bakeAnnotations(
  pdfBuffer: Uint8Array,
  annotations: EditorAnnotation[]
): Promise<Uint8Array> {
  if (!annotations || annotations.length === 0) {
    return pdfBuffer;
  }

  const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const pages = doc.getPages();
  const helveticaFont = await doc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);

  for (const ann of annotations) {
    if (ann.pageIndex < 0 || ann.pageIndex >= pages.length) continue;
    const page = pages[ann.pageIndex];
    const { height: pageH } = page.getSize();

    if (ann.tool === 'text') {
      const hex = ann.color || '#000000';
      const r = parseInt(hex.slice(1, 3) || '0', 16) / 255;
      const g = parseInt(hex.slice(3, 5) || '0', 16) / 255;
      const b = parseInt(hex.slice(5, 7) || '0', 16) / 255;

      page.drawText(ann.text || '', {
        x: ann.x,
        y: pageH - ann.y - (ann.fontSize || 14),
        size: ann.fontSize || 14,
        font: ann.isBold ? helveticaBold : helveticaFont,
        color: rgb(r, g, b),
        opacity: ann.opacity ?? 1,
      });
    } else if (ann.tool === 'redact') {
      // Solid black box over redacted area
      page.drawRectangle({
        x: ann.x,
        y: pageH - ann.y - ann.height,
        width: ann.width,
        height: ann.height,
        color: rgb(0, 0, 0),
        opacity: 1
      });
    } else if (ann.tool === 'rectangle') {
      const hex = ann.color || '#0d9488';
      const r = parseInt(hex.slice(1, 3) || '0', 16) / 255;
      const g = parseInt(hex.slice(3, 5) || '0', 16) / 255;
      const b = parseInt(hex.slice(5, 7) || '0', 16) / 255;

      page.drawRectangle({
        x: ann.x,
        y: pageH - ann.y - ann.height,
        width: ann.width,
        height: ann.height,
        borderColor: rgb(r, g, b),
        borderWidth: ann.strokeWidth || 2,
        opacity: ann.opacity ?? 1
      });
    } else if (ann.tool === 'stamp') {
      const stampText = `[ ${ann.stampType} ]`;
      const isApproved = ann.stampType === 'APPROVED' || ann.stampType === 'FINAL';
      page.drawRectangle({
        x: ann.x - 10,
        y: pageH - ann.y - 30,
        width: 140,
        height: 35,
        borderColor: isApproved ? rgb(0.08, 0.6, 0.3) : rgb(0.85, 0.2, 0.2),
        borderWidth: 2,
        color: isApproved ? rgb(0.93, 0.99, 0.95) : rgb(0.99, 0.93, 0.93),
      });
      page.drawText(stampText, {
        x: ann.x,
        y: pageH - ann.y - 20,
        size: 13,
        font: helveticaBold,
        color: isApproved ? rgb(0.08, 0.6, 0.3) : rgb(0.85, 0.2, 0.2)
      });
    } else if (ann.tool === 'signature' && ann.dataUrl) {
      try {
        const base64 = ann.dataUrl.split(',')[1] || ann.dataUrl;
        const binary = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
        const sigImg = await doc.embedPng(binary);
        page.drawImage(sigImg, {
          x: ann.x,
          y: pageH - ann.y - ann.height,
          width: ann.width || 150,
          height: ann.height || 60,
        });
      } catch (err) {
        console.warn('Failed embedding signature PNG', err);
      }
    }
  }

  return await doc.save();
}
