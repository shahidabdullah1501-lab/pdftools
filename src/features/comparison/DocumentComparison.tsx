import React, { useState, useEffect, useRef } from 'react';
import {
  GitCompare,
  FileText,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useDocumentStore } from '../../stores/documentStore';
import { renderPageToCanvas, extractPdfPagesInfo } from '../../services/pdfRenderer';
import { compareDocuments } from '../../services/aiEngine';
import { DocumentComparisonResult } from '../../types/ai';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';
import { WorkspaceDocument } from '../../types/workspace';

export const DocumentComparison: React.FC = () => {
  const { documents, loadSampleDocument } = useWorkspaceStore();
  const [docA, setDocA] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [docB, setDocB] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [pageIndex, setPageIndex] = useState(1);
  const [zoom, setZoom] = useState(0.85);
  const [isComparing, setIsComparing] = useState(false);
  const [diffResult, setDiffResult] = useState<DocumentComparisonResult | null>(null);

  const canvasARef = useRef<HTMLCanvasElement>(null);
  const canvasBRef = useRef<HTMLCanvasElement>(null);

  // Initialize with sample documents for instant demonstration
  useEffect(() => {
    const initSamples = async () => {
      const s1 = await loadSampleDocument('sample-medical-clinical');
      const s2 = await loadSampleDocument('sample-business-contract');
      setDocA({ name: s1.doc.name, bytes: s1.bytes });
      setDocB({ name: s2.doc.name, bytes: s2.bytes });
    };
    initSamples();
  }, []);

  // Render both pages side-by-side
  useEffect(() => {
    if (docA?.bytes && canvasARef.current) {
      renderPageToCanvas(docA.bytes, pageIndex, canvasARef.current, zoom, 0);
    }
    if (docB?.bytes && canvasBRef.current) {
      renderPageToCanvas(docB.bytes, pageIndex, canvasBRef.current, zoom, 0);
    }
  }, [docA, docB, pageIndex, zoom]);

  const handleRunComparison = async () => {
    if (!docA || !docB) return;
    setIsComparing(true);
    try {
      const pagesA = await extractPdfPagesInfo(docA.bytes);
      const pagesB = await extractPdfPagesInfo(docB.bytes);
      const res = await compareDocuments({ name: docA.name, pages: pagesA }, { name: docB.name, pages: pagesB });
      setDiffResult(res);
    } catch (err) {
      console.error('Comparison error:', err);
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20 text-xs">
      <DisclaimerBanner />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="section-title text-brand-600 mb-1">Diff Intelligence</div>
          <h1 className="text-heading font-extrabold text-slate-900">
            Document Comparison & Revision Diff
          </h1>
          <p className="text-slate-500 mt-1">
            Compare two PDF versions side-by-side to detect additions, deletions, clause changes, and layout shifts.
          </p>
        </div>

        <button
          onClick={handleRunComparison}
          disabled={isComparing || !docA || !docB}
          className="btn-primary text-xs px-5 py-2.5 shadow-sm"
        >
          <Sparkles className="w-4 h-4" />
          {isComparing ? 'Analyzing Differences...' : 'Run AI Diff Comparison'}
        </button>
      </div>

      {/* Selector Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-3 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="badge badge-teal py-0">Document A (Original)</span>
            <span className="font-bold text-slate-900 truncate max-w-[200px]">{docA?.name || 'Select Doc'}</span>
          </div>
          <select
            onChange={async (e) => {
              const res = await loadSampleDocument(e.target.value);
              setDocA({ name: res.doc.name, bytes: res.bytes });
            }}
            className="input py-1 px-2 text-xs w-auto bg-slate-50"
          >
            <option value="sample-medical-clinical">Cardiology Clinical Guidelines</option>
            <option value="sample-business-contract">Master SaaS Agreement</option>
            <option value="sample-quarterly-financial">Q3 Financial Disclosure</option>
          </select>
        </div>

        <div className="card p-3 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="badge badge-purple py-0">Document B (Revision)</span>
            <span className="font-bold text-slate-900 truncate max-w-[200px]">{docB?.name || 'Select Doc'}</span>
          </div>
          <select
            defaultValue="sample-business-contract"
            onChange={async (e) => {
              const res = await loadSampleDocument(e.target.value);
              setDocB({ name: res.doc.name, bytes: res.bytes });
            }}
            className="input py-1 px-2 text-xs w-auto bg-slate-50"
          >
            <option value="sample-business-contract">Master SaaS Agreement</option>
            <option value="sample-medical-clinical">Cardiology Clinical Guidelines</option>
            <option value="sample-quarterly-financial">Q3 Financial Disclosure</option>
          </select>
        </div>
      </div>

      {/* AI Difference Analysis Result Banner if run */}
      {diffResult && (
        <div className="card p-5 bg-gradient-to-br from-brand-50/70 to-teal-50/40 border-brand-200 space-y-3 animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-600" />
              <h3 className="font-bold text-sm text-slate-900">AI Comparison Overview</h3>
            </div>
            <span className="badge badge-teal font-bold px-3 py-1">
              Similarity Index: {diffResult.similarityScore}%
            </span>
          </div>

          <p className="text-slate-700 leading-relaxed">{diffResult.summary}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
            {diffResult.diffs.map((d, i) => (
              <div key={i} className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className={`badge ${
                    d.type === 'added' ? 'badge-green' : d.type === 'removed' ? 'badge-red' : 'badge-amber'
                  } py-0 text-[9px] uppercase`}>
                    {d.type}
                  </span>
                  <span className="text-[10px] text-slate-400">Page {d.pageNumber}</span>
                </div>
                <div className="font-semibold text-slate-900">{d.title}</div>
                <p className="text-[11px] text-slate-500">{d.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Synchronized Dual Stage Navigation Bar */}
      <div className="flex items-center justify-between bg-white card p-2.5">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPageIndex(Math.max(1, pageIndex - 1))}
            disabled={pageIndex <= 1}
            className="p-1.5 rounded-lg border text-slate-600 disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-semibold text-slate-800">Comparing Page {pageIndex}</span>
          <button
            onClick={() => setPageIndex(pageIndex + 1)}
            className="p-1.5 rounded-lg border text-slate-600"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button onClick={() => setZoom((z) => Math.max(0.4, z - 0.1))} className="p-1.5 border rounded-lg">
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-semibold text-[11px] px-1">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(2.0, z + 0.1))} className="p-1.5 border rounded-lg">
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Side-by-Side Dual Canvas Staging */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Document A Canvas */}
        <div className="card p-4 flex flex-col items-center bg-slate-200/50 min-h-[500px] overflow-auto">
          <div className="text-xs font-bold text-slate-700 mb-3 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-brand-600" />
            <span>Document A: {docA?.name}</span>
          </div>
          <div className="bg-white shadow-xl rounded-sm">
            <canvas ref={canvasARef} className="block" />
          </div>
        </div>

        {/* Document B Canvas */}
        <div className="card p-4 flex flex-col items-center bg-slate-200/50 min-h-[500px] overflow-auto">
          <div className="text-xs font-bold text-slate-700 mb-3 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-purple-600" />
            <span>Document B: {docB?.name}</span>
          </div>
          <div className="bg-white shadow-xl rounded-sm">
            <canvas ref={canvasBRef} className="block" />
          </div>
        </div>
      </div>
    </div>
  );
};
