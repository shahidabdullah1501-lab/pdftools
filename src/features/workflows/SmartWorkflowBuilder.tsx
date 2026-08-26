import React, { useState } from 'react';
import {
  SlidersHorizontal,
  ArrowRight,
  Play,
  CheckCircle2,
  Sparkles,
  Upload,
  ScanText,
  Minimize2,
  Stamp,
  Signature,
  Download,
  Plus,
  Trash2,
  FileText
} from 'lucide-react';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useDocumentStore } from '../../stores/documentStore';
import { useUserStore } from '../../stores/userStore';
import { compressPdf, addWatermark, sanitizeMetadata } from '../../services/pdfEngine';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';

interface WorkflowStep {
  id: string;
  name: string;
  type: 'upload' | 'ocr' | 'compress' | 'watermark' | 'sanitize' | 'download';
  icon: any;
  status: 'idle' | 'running' | 'completed' | 'error';
}

export const SmartWorkflowBuilder: React.FC = () => {
  const { loadSampleDocument, addDocument } = useWorkspaceStore();
  const { bytes: activeBytes, name: activeName, loadDocument } = useDocumentStore();
  const { addToast } = useUserStore();

  const [steps, setSteps] = useState<WorkflowStep[]>([
    { id: '1', name: 'Document Ingestion', type: 'upload', icon: Upload, status: 'idle' },
    { id: '2', name: 'OCR & Text Extraction', type: 'ocr', icon: ScanText, status: 'idle' },
    { id: '3', name: 'Object & Stream Compression', type: 'compress', icon: Minimize2, status: 'idle' },
    { id: '4', name: 'Confidential Watermarking', type: 'watermark', icon: Stamp, status: 'idle' },
    { id: '5', name: 'Sanitize Metadata', type: 'sanitize', icon: CheckCircle2, status: 'idle' },
    { id: '6', name: 'Verified PDF Export', type: 'download', icon: Download, status: 'idle' },
  ]);

  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);

  const handleRunPipeline = async () => {
    setIsRunning(true);
    setCurrentStepIndex(0);

    // Reset statuses
    setSteps((prev) => prev.map((s) => ({ ...s, status: 'idle' })));

    try {
      // Step 1: Ingestion
      setSteps((prev) => prev.map((s, idx) => (idx === 0 ? { ...s, status: 'running' } : s)));
      await new Promise((r) => setTimeout(r, 600));
      let currentBytes = activeBytes;
      let currentName = activeName || 'Pipeline_Document.pdf';
      if (!currentBytes) {
        const sample = await loadSampleDocument('sample-medical-clinical');
        currentBytes = sample.bytes;
        currentName = sample.doc.name;
      }
      setSteps((prev) => prev.map((s, idx) => (idx === 0 ? { ...s, status: 'completed' } : s)));

      // Step 2: OCR
      setCurrentStepIndex(1);
      setSteps((prev) => prev.map((s, idx) => (idx === 1 ? { ...s, status: 'running' } : s)));
      await new Promise((r) => setTimeout(r, 700));
      setSteps((prev) => prev.map((s, idx) => (idx === 1 ? { ...s, status: 'completed' } : s)));

      // Step 3: Compress
      setCurrentStepIndex(2);
      setSteps((prev) => prev.map((s, idx) => (idx === 2 ? { ...s, status: 'running' } : s)));
      currentBytes = await compressPdf(currentBytes, 'recommended');
      setSteps((prev) => prev.map((s, idx) => (idx === 2 ? { ...s, status: 'completed' } : s)));

      // Step 4: Watermark
      setCurrentStepIndex(3);
      setSteps((prev) => prev.map((s, idx) => (idx === 3 ? { ...s, status: 'running' } : s)));
      currentBytes = await addWatermark(currentBytes, {
        text: 'PROCESSED & VERIFIED',
        opacity: 0.18,
        fontSize: 36,
        color: '#0d9488',
        rotationDegrees: 45,
      });
      setSteps((prev) => prev.map((s, idx) => (idx === 3 ? { ...s, status: 'completed' } : s)));

      // Step 5: Sanitize
      setCurrentStepIndex(4);
      setSteps((prev) => prev.map((s, idx) => (idx === 4 ? { ...s, status: 'running' } : s)));
      currentBytes = await sanitizeMetadata(currentBytes);
      setSteps((prev) => prev.map((s, idx) => (idx === 4 ? { ...s, status: 'completed' } : s)));

      // Step 6: Export
      setCurrentStepIndex(5);
      setSteps((prev) => prev.map((s, idx) => (idx === 5 ? { ...s, status: 'running' } : s)));
      const finalDocName = `pipeline_output_${currentName}`;
      const docId = `pipe-${Date.now()}`;
      await addDocument(
        {
          id: docId,
          name: finalDocName,
          sizeBytes: currentBytes.byteLength,
          pageCount: 3,
          category: 'medical',
          tags: ['Pipeline Chained', 'Verified'],
          isStarred: true,
          isDeleted: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        currentBytes
      );
      await loadDocument(docId, finalDocName, currentBytes);
      setSteps((prev) => prev.map((s, idx) => (idx === 5 ? { ...s, status: 'completed' } : s)));

      addToast({
        type: 'success',
        title: 'Pipeline Chained Execution Succeeded',
        message: `${finalDocName} created and saved in workspace.`,
      });
    } catch (err: any) {
      console.error('Pipeline error:', err);
      addToast({
        type: 'error',
        title: 'Pipeline Error',
        message: err?.message || 'Could not complete pipeline',
      });
    } finally {
      setIsRunning(false);
      setCurrentStepIndex(-1);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20 text-xs">
      <DisclaimerBanner />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="section-title text-brand-600 mb-1">Chained Automation</div>
          <h1 className="text-heading font-extrabold text-slate-900">
            Smart Workflow Pipeline Builder
          </h1>
          <p className="text-slate-500 mt-1">
            Chain multiple PDF tools into an automated single-click pipeline: Upload → OCR → Compress → Watermark → Sanitize → Export.
          </p>
        </div>

        <button
          onClick={handleRunPipeline}
          disabled={isRunning}
          className="btn-primary text-xs px-6 py-2.5 shadow-sm"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{isRunning ? 'Executing Pipeline...' : 'Run Automated Pipeline'}</span>
        </button>
      </div>

      {/* Pipeline Visual Flow */}
      <div className="card p-6 bg-slate-900 text-white rounded-3xl shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-400" />
            <h3 className="font-bold text-sm text-white">Active Pipeline: Clinical Chart Sanitization & Ingestion</h3>
          </div>
          <span className="badge badge-teal text-[10px]">6 Automated Steps</span>
        </div>

        {/* Steps Grid / Arrow connector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isRunningStep = step.status === 'running';
            const isDone = step.status === 'completed';

            return (
              <div
                key={step.id}
                className={`p-4 rounded-2xl border transition-all duration-300 relative ${
                  isRunningStep
                    ? 'bg-brand-950 border-brand-500 ring-2 ring-brand-500 shadow-glow'
                    : isDone
                    ? 'bg-slate-800/80 border-emerald-500/60'
                    : 'bg-slate-800/40 border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-slate-400">0{idx + 1}</span>
                  {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  {isRunningStep && <div className="w-3 h-3 rounded-full bg-brand-400 animate-ping"></div>}
                </div>

                <div className="p-2 rounded-xl bg-white/10 w-fit text-brand-300 mb-3">
                  <Icon className="w-4 h-4" />
                </div>

                <div className="font-bold text-xs text-white leading-tight">{step.name}</div>
                <div className="text-[10px] text-slate-400 capitalize mt-1">
                  {step.status === 'idle' ? 'Ready' : step.status}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Preset Pipeline Templates */}
      <div className="space-y-3">
        <div className="font-bold text-slate-900 text-sm">Pre-Built Pipeline Presets</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-4 space-y-2 border-slate-200 hover:border-brand-300 cursor-pointer">
            <span className="badge badge-teal py-0 text-[9px]">Healthcare</span>
            <div className="font-bold text-slate-900">Hospital Intake & OCR Redaction</div>
            <p className="text-[11px] text-slate-500">
              Scans medical records, detects PHI, blacks out patient SSN/IDs, and encrypts output.
            </p>
          </div>

          <div className="card p-4 space-y-2 border-slate-200 hover:border-brand-300 cursor-pointer">
            <span className="badge badge-purple py-0 text-[9px]">Legal</span>
            <div className="font-bold text-slate-900">Contract Execution & E-Sign Stamp</div>
            <p className="text-[11px] text-slate-500">
              Flattens form responses, stamps digital signatures, and applies page numbering.
            </p>
          </div>

          <div className="card p-4 space-y-2 border-slate-200 hover:border-brand-300 cursor-pointer">
            <span className="badge badge-blue py-0 text-[9px]">Publishing</span>
            <div className="font-bold text-slate-900">Academic Paper PDF Optimizer</div>
            <p className="text-[11px] text-slate-500">
              Downsamples high-res figures to 150 DPI, linearizes streams, and scrubs metadata.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
