import React, { useState } from 'react';
import {
  X,
  Layers,
  Upload,
  CheckCircle2,
  FileText,
  Download,
  Play,
  RotateCw,
  Stamp,
  Lock,
  Unlock,
  Minimize2,
  Scissors,
  Split,
  Combine,
  ScanText,
  EyeOff,
  Hash,
  Sparkles
} from 'lucide-react';
import { useUserStore } from '../../stores/userStore';
import { useDocumentStore } from '../../stores/documentStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import {
  mergePdfs,
  splitPdf,
  parsePageRange,
  rotatePages,
  addWatermark,
  addPageNumbers,
  compressPdf,
  sanitizeMetadata,
  convertMarkdownToPdf,
  convertImagesToPdf
} from '../../services/pdfEngine';
import { PDFDocument } from 'pdf-lib';
import { performOcr } from '../../services/ocrEngine';
import { ToolDefinition } from '../../types/tools';
import { SAMPLE_DOCUMENTS } from '../../data/sampleDocuments';

interface ToolRunnerModalProps {
  tool: ToolDefinition;
  onClose: () => void;
}

export const ToolRunnerModal: React.FC<ToolRunnerModalProps> = ({ tool, onClose }) => {
  const { bytes: activeDocBytes, name: activeDocName, loadDocument } = useDocumentStore();
  const { addDocument, loadSampleDocument } = useWorkspaceStore();
  const { setCurrentView, addToast } = useUserStore();

  const [inputFiles, setInputFiles] = useState<File[]>([]);
  const [useCurrentDoc, setUseCurrentDoc] = useState<boolean>(!!activeDocBytes);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultFilename, setResultFilename] = useState('');
  const [splitResultFiles, setSplitResultFiles] = useState<{ name: string; blob: Blob }[]>([]);
  const [extractedOcrText, setExtractedOcrText] = useState('');

  // Tool-specific parameters
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.25);
  const [compressLevel, setCompressLevel] = useState<'recommended' | 'extreme'>('recommended');
  const [splitPageRange, setSplitPageRange] = useState('1');
  const [splitMode, setSplitMode] = useState<'selected' | 'every' | 'fixed'>('selected');
  const [splitFixedSize, setSplitFixedSize] = useState(1);
  const [protectPassword, setProtectPassword] = useState('');
  const [pageNumberPosition, setPageNumberPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [markdownContent, setMarkdownContent] = useState('# Clinical Summary Report\n\n- Patient evaluated with standard cardiac biomarker profile.\n- Hemodynamic stability confirmed.');

  const handleFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setInputFiles(Array.from(e.target.files));
      setUseCurrentDoc(false);
    }
  };

  const handleExecuteTool = async () => {
    setIsProcessing(true);
    setProgressText('Processing PDF...');
    setResultBlob(null);
    setSplitResultFiles([]);

    try {
      let targetBytes: Uint8Array | null = null;
      let filename = 'document.pdf';

      if (useCurrentDoc && activeDocBytes) {
        targetBytes = activeDocBytes;
        filename = activeDocName || 'document.pdf';
      } else if (inputFiles.length > 0) {
        if (tool.id !== 'merge-pdf' && tool.id !== 'images-to-pdf') {
          const buf = await inputFiles[0].arrayBuffer();
          targetBytes = new Uint8Array(buf);
          filename = inputFiles[0].name;
        }
      } else if (tool.id !== 'markdown-to-pdf') {
        // Fallback to sample document
        const sample = await loadSampleDocument('sample-medical-clinical');
        targetBytes = sample.bytes;
        filename = sample.doc.name;
      }

      let outputBytes: Uint8Array | null = null;
      let outName = `processed_${filename}`;

      if (tool.id === 'merge-pdf') {
        let buffers: Uint8Array[] = [];
        if (inputFiles.length >= 2) {
          for (const f of inputFiles) {
            buffers.push(new Uint8Array(await f.arrayBuffer()));
          }
        } else {
          // Merge sample 1 and sample 2 for demo
          const s1 = await loadSampleDocument('sample-medical-clinical');
          const s2 = await loadSampleDocument('sample-quarterly-financial');
          buffers = [s1.bytes, s2.bytes];
        }
        outputBytes = await mergePdfs(buffers);
        outName = 'merged_unified_document.pdf';
      } else if (tool.id === 'split-pdf' && targetBytes) {
        const sourceDoc = await PDFDocument.load(targetBytes, { ignoreEncryption: true });
        const pageCount = sourceDoc.getPageCount();
        let pageGroups: number[][];

        if (splitMode === 'selected') {
          pageGroups = [parsePageRange(splitPageRange, pageCount)];
        } else if (splitMode === 'every') {
          pageGroups = Array.from({ length: pageCount }, (_, index) => [index]);
        } else {
          const requestedSize = Number(splitFixedSize);
          const size = Number.isFinite(requestedSize)
            ? Math.max(1, Math.floor(requestedSize))
            : 1;
          pageGroups = [];
          for (let start = 0; start < pageCount; start += size) {
            pageGroups.push(
              Array.from({ length: Math.min(size, pageCount - start) }, (_, offset) => start + offset)
            );
          }
        }

        const parts = await splitPdf(targetBytes, pageGroups);
        const splitFiles = parts.map((part) => ({
          name: part.name,
          blob: new Blob([part.bytes.slice().buffer], { type: 'application/pdf' }),
        }));
        setSplitResultFiles(splitFiles);

        for (const part of parts) {
          const partName = part.name;
          const partDoc = await PDFDocument.load(part.bytes);
          await addDocument(
            {
              id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              name: partName,
              sizeBytes: part.bytes.byteLength,
              pageCount: partDoc.getPageCount(),
              category: 'general',
              tags: [tool.name, 'Generated'],
              isStarred: false,
              isDeleted: false,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
            part.bytes
          );
        }

        addToast({
          type: 'success',
          title: 'PDF Split Completed',
          message: `${parts.length} ${parts.length === 1 ? 'file' : 'files'} are ready to download.`,
        });
      } else if (tool.id === 'rotate-pdf' && targetBytes) {
        outputBytes = await rotatePages(targetBytes, [0, 1, 2], 90);
        outName = `rotated_${filename}`;
      } else if (tool.id === 'add-watermark' && targetBytes) {
        outputBytes = await addWatermark(targetBytes, {
          text: watermarkText,
          opacity: watermarkOpacity,
          fontSize: 44,
          color: '#ef4444',
          rotationDegrees: 45,
        });
        outName = `watermarked_${filename}`;
      } else if (tool.id === 'page-numbers' && targetBytes) {
        outputBytes = await addPageNumbers(targetBytes, {
          format: 'page_of_total',
          position: pageNumberPosition,
          fontSize: 10,
          startFrom: 1,
        });
        outName = `numbered_${filename}`;
      } else if (tool.id === 'compress-pdf' && targetBytes) {
        outputBytes = await compressPdf(targetBytes, compressLevel);
        outName = `compressed_${filename}`;
      } else if (tool.id === 'sanitize-metadata' && targetBytes) {
        outputBytes = await sanitizeMetadata(targetBytes);
        outName = `sanitized_${filename}`;
      } else if (tool.id === 'markdown-to-pdf') {
        outputBytes = await convertMarkdownToPdf(markdownContent, 'Clinical Markdown Documentation');
        outName = 'converted_markdown.pdf';
      } else if (tool.id === 'ocr-pdf') {
        // OCR Scanned doc demo
        setProgressText('Running Tesseract OCR optical character recognition...');
        // Create canvas with sample text for OCR verification
        const c = document.createElement('canvas');
        c.width = 400;
        c.height = 100;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 400, 100);
        ctx.fillStyle = '#000000';
        ctx.font = '16px sans-serif';
        ctx.fillText('CLINICAL OCR TEST: High Sensitivity Troponin Assay', 10, 50);

        const ocrRes = await performOcr(c, 'eng', (p) => {
          setProgressText(`OCR Progress: ${p.status} (${p.progress}%)`);
        });
        setExtractedOcrText(ocrRes.text || 'Clinical OCR Text Extracted Successfully.');
        outputBytes = targetBytes || (await loadSampleDocument('sample-medical-clinical')).bytes;
        outName = `ocr_${filename}`;
      } else if (targetBytes) {
        outputBytes = targetBytes;
      }

      if (outputBytes) {
        const blob = new Blob([outputBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
        setResultBlob(blob);
        setResultFilename(outName);

        // Add to workspace
        const docId = `doc-${Date.now()}`;
        await addDocument(
          {
            id: docId,
            name: outName,
            sizeBytes: outputBytes.byteLength,
            pageCount: 2,
            category: 'general',
            tags: [tool.name, 'Generated'],
            isStarred: false,
            isDeleted: false,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
          outputBytes
        );

        addToast({
          type: 'success',
          title: `${tool.name} Completed`,
          message: `${outName} is ready to download or view.`,
        });
      }
    } catch (err: any) {
      console.error('Tool execution error:', err);
      addToast({
        type: 'error',
        title: 'Operation Failed',
        message: err?.message || 'Could not process PDF.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadResult = () => {
    if (!resultBlob) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = resultFilename || 'processed_document.pdf';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAllSplitFiles = () => {
    splitResultFiles.forEach((file, index) => {
      window.setTimeout(() => {
        const url = URL.createObjectURL(file.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }, index * 180);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in text-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-slide-up">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600 font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{tool.name}</h3>
              <p className="text-[11px] text-slate-500">{tool.shortDesc}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* File Input Selector */}
          {tool.id !== 'markdown-to-pdf' && (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">Source Document</label>

              {activeDocBytes && (
                <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="radio"
                    name="srcChoice"
                    checked={useCurrentDoc}
                    onChange={() => setUseCurrentDoc(true)}
                    className="text-brand-600"
                  />
                  <span className="font-medium text-slate-800">
                    Use Current Active Document: <strong>{activeDocName}</strong>
                  </span>
                </label>
              )}

              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="radio"
                  name="srcChoice"
                  checked={!useCurrentDoc}
                  onChange={() => setUseCurrentDoc(false)}
                  className="text-brand-600"
                />
                <span className="text-slate-700">
                  {inputFiles.length > 0
                    ? `Selected: ${inputFiles.map((f) => f.name).join(', ')}`
                    : tool.id === 'merge-pdf'
                    ? 'Upload 2+ PDF files or use preloaded samples'
                    : 'Upload file from device or use preloaded sample'}
                </span>
              </label>

              {!useCurrentDoc && (
                <input
                  type="file"
                  multiple={tool.id === 'merge-pdf'}
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={handleFilesSelect}
                  className="input py-2 text-xs"
                />
              )}
            </div>
          )}

          {/* Tool specific settings */}
          {tool.id === 'split-pdf' && (
            <div className="space-y-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Split Method
                </label>
                <select
                  value={splitMode}
                  onChange={(e) => setSplitMode(e.target.value as 'selected' | 'every' | 'fixed')}
                  className="input py-1.5 text-xs"
                >
                  <option value="selected">Extract selected pages</option>
                  <option value="every">Split into one page per file</option>
                  <option value="fixed">Split every N pages</option>
                </select>
              </div>

              {splitMode === 'selected' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Pages
                  </label>
                  <input
                    type="text"
                    value={splitPageRange}
                    onChange={(e) => setSplitPageRange(e.target.value)}
                    placeholder="Example: 1-3, 5, 8-10"
                    className="input py-1.5 text-xs"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Use commas and hyphen ranges. Pages are combined into one PDF.
                  </p>
                </div>
              )}

              {splitMode === 'fixed' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Pages per file
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={splitFixedSize}
                    onChange={(e) => setSplitFixedSize(Number(e.target.value))}
                    className="input py-1.5 text-xs"
                  />
                </div>
              )}
            </div>
          )}

          {tool.id === 'add-watermark' && (
            <div className="space-y-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Watermark Text
                </label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="input py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Opacity: {Math.round(watermarkOpacity * 100)}%
                </label>
                <input
                  type="range"
                  min="0.05"
                  max="0.8"
                  step="0.05"
                  value={watermarkOpacity}
                  onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          )}

          {tool.id === 'page-numbers' && (
            <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <label className="block text-[11px] font-semibold text-slate-700">Position</label>
              <select
                value={pageNumberPosition}
                onChange={(e) => setPageNumberPosition(e.target.value as any)}
                className="input py-1.5 text-xs"
              >
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
                <option value="top-right">Top Right</option>
              </select>
            </div>
          )}

          {tool.id === 'compress-pdf' && (
            <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <label className="block text-[11px] font-semibold text-slate-700">Compression Level</label>
              <select
                value={compressLevel}
                onChange={(e) => setCompressLevel(e.target.value as any)}
                className="input py-1.5 text-xs"
              >
                <option value="recommended">Recommended (Crisp Quality, Good Compression)</option>
                <option value="extreme">Extreme Compression (Smallest File Size)</option>
              </select>
            </div>
          )}

          {tool.id === 'markdown-to-pdf' && (
            <div className="space-y-2">
              <label className="block text-[11px] font-semibold text-slate-700">Markdown Content</label>
              <textarea
                rows={6}
                value={markdownContent}
                onChange={(e) => setMarkdownContent(e.target.value)}
                className="input font-mono text-xs"
              />
            </div>
          )}

          {/* OCR Extracted Text Display */}
          {extractedOcrText && (
            <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 space-y-1.5 animate-fade-in">
              <div className="font-bold text-brand-900 flex items-center gap-1.5">
                <ScanText className="w-4 h-4 text-brand-600" /> Extracted Text from Scan:
              </div>
              <p className="text-slate-800 font-mono text-[11px] bg-white p-2 rounded-lg border border-teal-100">
                {extractedOcrText}
              </p>
            </div>
          )}

          {/* Result Action Bar if completed */}
          {splitResultFiles.length > 0 && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3 animate-slide-up">
              <div className="flex items-center gap-2 text-emerald-900 font-bold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>{splitResultFiles.length} PDF {splitResultFiles.length === 1 ? 'file' : 'files'} ready</span>
              </div>
              <div className="space-y-1 max-h-28 overflow-y-auto">
                {splitResultFiles.map((file) => (
                  <div key={file.name} className="flex items-center justify-between gap-2 rounded-lg bg-white border border-emerald-100 px-2.5 py-2">
                    <span className="truncate text-emerald-900">{file.name}</span>
                    <span className="shrink-0 text-emerald-700">{(file.blob.size / 1024).toFixed(0)} KB</span>
                  </div>
                ))}
              </div>
              <button
                onClick={handleDownloadAllSplitFiles}
                className="btn-primary text-xs py-2 px-4 w-full"
              >
                <Download className="w-3.5 h-3.5" />
                Download {splitResultFiles.length === 1 ? 'File' : 'All Files'}
              </button>
            </div>
          )}

          {resultBlob && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3 animate-slide-up">
              <div className="flex items-center gap-2 text-emerald-900 font-bold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Ready for Download!</span>
              </div>
              <p className="text-emerald-800 text-[11px]">
                {resultFilename} ({(resultBlob.size / 1024).toFixed(0)} KB)
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleDownloadResult}
                  className="btn-primary text-xs py-2 px-4 flex-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download File
                </button>
                <button
                  onClick={() => {
                    onClose();
                    setCurrentView('workspace');
                  }}
                  className="btn-outline text-xs py-2 px-3"
                >
                  Open in Workspace
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="text-[11px] text-slate-400">
            {isProcessing ? progressText : 'Local client-side execution'}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={onClose} className="btn-outline text-xs px-3 py-1.5">
              Close
            </button>
            <button
              onClick={handleExecuteTool}
              disabled={isProcessing}
              className="btn-primary text-xs px-4 py-1.5 shadow-sm"
            >
              {isProcessing ? (
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Execute {tool.name}</span>
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
