import React, { useRef } from 'react';
import {
  Layers,
  UploadCloud,
  Play,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  Minimize2,
  Stamp,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { useBatchStore } from '../../stores/batchStore';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';

export const BatchProcessing: React.FC = () => {
  const {
    tasks,
    isProcessing,
    activeBatchAction,
    watermarkText,
    addTasks,
    removeTask,
    clearTasks,
    setActiveBatchAction,
    setWatermarkText,
    processBatch,
  } = useBatchStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addTasks(Array.from(e.target.files));
    }
  };

  const handleDownloadItem = (task: typeof tasks[0]) => {
    if (!task.resultBlob) return;
    const url = URL.createObjectURL(task.resultBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = task.resultName || `processed_${task.name}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    tasks.forEach((t) => {
      if (t.status === 'completed' && t.resultBlob) {
        handleDownloadItem(t);
      }
    });
  };

  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20 text-xs">
      <DisclaimerBanner />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="section-title text-brand-600 mb-1">High-Volume Automation</div>
          <h1 className="text-heading font-extrabold text-slate-900">
            Batch Document Processing Center
          </h1>
          <p className="text-slate-500 mt-1">
            Process dozens of PDFs simultaneously — compress, watermark, sanitize metadata, or convert in one batch.
          </p>
        </div>

        {tasks.length > 0 && (
          <div className="flex items-center gap-2">
            {completedCount > 0 && (
              <button
                onClick={handleDownloadAll}
                className="btn-outline text-xs px-4 py-2"
              >
                <Download className="w-4 h-4 text-brand-600" />
                Download Completed ({completedCount})
              </button>
            )}
            <button
              onClick={processBatch}
              disabled={isProcessing}
              className="btn-primary text-xs px-5 py-2 shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              {isProcessing ? 'Processing Queue...' : `Start Batch (${tasks.length})`}
            </button>
          </div>
        )}
      </div>

      {/* Batch Action Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => setActiveBatchAction('compress')}
          className={`card p-4 text-left transition-all border ${
            activeBatchAction === 'compress'
              ? 'border-brand-500 ring-2 ring-brand-500/20 bg-brand-50/40'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Minimize2 className="w-4 h-4 text-brand-600" /> Batch Compress
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Reduce size of all uploaded PDFs by optimizing stream objects.
          </p>
        </button>

        <button
          onClick={() => setActiveBatchAction('watermark')}
          className={`card p-4 text-left transition-all border ${
            activeBatchAction === 'watermark'
              ? 'border-brand-500 ring-2 ring-brand-500/20 bg-brand-50/40'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Stamp className="w-4 h-4 text-brand-600" /> Batch Watermark
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Stamp all documents with custom confidentiality text.
          </p>
        </button>

        <button
          onClick={() => setActiveBatchAction('sanitize')}
          className={`card p-4 text-left transition-all border ${
            activeBatchAction === 'sanitize'
              ? 'border-brand-500 ring-2 ring-brand-500/20 bg-brand-50/40'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <ShieldCheck className="w-4 h-4 text-brand-600" /> Batch Sanitize Metadata
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Scrub authors, creator software, and history stamps for privacy.
          </p>
        </button>
      </div>

      {/* Watermark input if active */}
      {activeBatchAction === 'watermark' && (
        <div className="card p-4 bg-slate-50 border-slate-200 flex items-center gap-3">
          <label className="font-semibold text-slate-700 whitespace-nowrap">Watermark Text:</label>
          <input
            type="text"
            value={watermarkText}
            onChange={(e) => setWatermarkText(e.target.value)}
            className="input py-1.5 text-xs max-w-xs"
          />
        </div>
      )}

      {/* Upload Dropzone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="card-interactive border-2 border-dashed border-slate-300 p-8 text-center bg-white hover:bg-slate-50/60"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
        <UploadCloud className="w-10 h-10 text-brand-600 mx-auto mb-2" />
        <h3 className="text-sm font-bold text-slate-800">Add PDF files to batch queue</h3>
        <p className="text-xs text-slate-400 mt-0.5">Select 5, 20, or 50+ PDFs simultaneously</p>
      </div>

      {/* Task Queue List */}
      {tasks.length > 0 && (
        <div className="card overflow-hidden">
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between font-bold text-slate-700">
            <span>Processing Queue ({tasks.length} items)</span>
            <button onClick={clearTasks} className="text-rose-600 hover:underline text-[11px] font-normal">
              Clear Queue
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <div key={task.id} className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50/70">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700 flex-shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="truncate min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{task.name}</div>
                    <div className="text-[10px] text-slate-400">{(task.sizeBytes / 1024).toFixed(0)} KB</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {task.status === 'pending' && (
                    <span className="badge bg-slate-100 text-slate-600">Pending</span>
                  )}
                  {task.status === 'processing' && (
                    <span className="badge badge-teal flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Processing
                    </span>
                  )}
                  {task.status === 'completed' && (
                    <span className="badge badge-green flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Complete
                    </span>
                  )}
                  {task.status === 'error' && (
                    <span className="badge badge-red flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Error
                    </span>
                  )}

                  {task.status === 'completed' && (
                    <button
                      onClick={() => handleDownloadItem(task)}
                      className="p-1.5 text-brand-700 hover:bg-brand-50 rounded-lg"
                      title="Download result"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => removeTask(task.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
