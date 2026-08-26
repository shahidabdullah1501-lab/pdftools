import React, { useState } from 'react';
import {
  Code,
  Terminal,
  Activity,
  Shield,
  Server,
  Play,
  CheckCircle2,
  Sparkles,
  Sliders,
  HardDrive,
  Cpu,
  Lock,
  Layers
} from 'lucide-react';
import { useUserStore } from '../../stores/userStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';

export const AdminApiPortal: React.FC = () => {
  const { subscription, addToast } = useUserStore();
  const { activityLogs, documents } = useWorkspaceStore();

  const [selectedEndpoint, setSelectedEndpoint] = useState<'merge' | 'compress' | 'watermark' | 'ocr' | 'ai'>('merge');
  const [apiConsoleResponse, setApiConsoleResponse] = useState<string | null>(null);
  const [isConsoleExecuting, setIsConsoleExecuting] = useState(false);

  const executeApiPlayground = async () => {
    setIsConsoleExecuting(true);
    setApiConsoleResponse(null);
    await new Promise((r) => setTimeout(r, 600));

    const mockResponses = {
      merge: {
        status: 200,
        success: true,
        job_id: `job_${Date.now()}`,
        operation: 'pdf.merge',
        output_url: 'blob:docuverse/client_merged_output.pdf',
        pages_processed: 6,
        execution_time_ms: 142,
      },
      compress: {
        status: 200,
        success: true,
        job_id: `job_${Date.now()}`,
        operation: 'pdf.compress',
        original_size_bytes: 421000,
        compressed_size_bytes: 98200,
        savings_percentage: '76.6%',
        execution_time_ms: 185,
      },
      watermark: {
        status: 200,
        success: true,
        job_id: `job_${Date.now()}`,
        operation: 'pdf.watermark',
        applied_watermark: 'CONFIDENTIAL',
        pages_stamped: 3,
        execution_time_ms: 92,
      },
      ocr: {
        status: 200,
        success: true,
        job_id: `job_${Date.now()}`,
        operation: 'pdf.ocr',
        confidence_score: 0.984,
        recognized_words_count: 640,
        language: 'eng',
        execution_time_ms: 410,
      },
      ai: {
        status: 200,
        success: true,
        model: 'docuverse-client-nlp-v1',
        prompt_tokens: 1420,
        completion_tokens: 180,
        response: 'Based on the clinical reference guidelines, continuous 12-lead ECG monitoring and biomarker triage are mandated within 10 minutes of patient arrival.',
        citations: [{ page: 1, confidence: 0.99 }],
      },
    };

    setApiConsoleResponse(JSON.stringify(mockResponses[selectedEndpoint], null, 2));
    setIsConsoleExecuting(false);
  };

  const getCurlSnippet = () => {
    return `curl -X POST https://api.docuverse.cloud/v1/pdf/${selectedEndpoint} \\
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>" \\
  -H "Content-Type: multipart/form-data" \\
  -F "file=@/path/to/clinical_document.pdf"`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20 text-xs">
      <DisclaimerBanner />

      {/* Header */}
      <div>
        <div className="section-title text-brand-600 mb-1">System & Developers</div>
        <h1 className="text-heading font-extrabold text-slate-900">
          Platform Architecture & System Telemetry
        </h1>
        <p className="text-slate-500 mt-1">
          Inspect client-side engine telemetry, review audit trails, and test API endpoint structures interactively.
        </p>
      </div>

      {/* System Metrics Telemetry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="font-semibold text-[11px] uppercase tracking-wider">Engine Status</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          </div>
          <div className="text-lg font-bold text-slate-900">100% Operational</div>
          <div className="text-[10px] text-emerald-600 font-medium">WebAssembly & WebWorkers Active</div>
        </div>

        <div className="card p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="font-semibold text-[11px] uppercase tracking-wider">Processed Docs</span>
            <Activity className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-lg font-bold text-slate-900">{documents.length} in Workspace</div>
          <div className="text-[10px] text-slate-400">IndexedDB Local Storage</div>
        </div>

        <div className="card p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="font-semibold text-[11px] uppercase tracking-wider">AI Compute Credits</span>
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-lg font-bold text-slate-900">{subscription.aiCreditsRemaining} Credits</div>
          <div className="text-[10px] text-purple-600 font-medium">Sub-second local NLP engine</div>
        </div>

        <div className="card p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="font-semibold text-[11px] uppercase tracking-wider">Security Tier</span>
            <Shield className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-lg font-bold text-slate-900">AES-256 GCM</div>
          <div className="text-[10px] text-slate-400">Zero-Knowledge Sandbox</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Security & Privacy Architecture */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-brand-600" />
            <h3 className="font-bold text-sm text-slate-900">Zero-Knowledge Data Protection</h3>
          </div>

          <p className="text-slate-600 leading-relaxed">
            DocuVerse is built with a local-first security paradigm. All PDF transformation, text parsing, OCR extraction, and annotation baking run in sandboxed in-browser workers.
          </p>

          <div className="space-y-2.5 pt-1">
            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
              <Lock className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900">No Server File Leakage</div>
                <div className="text-[11px] text-slate-500">Your documents remain on your device memory without remote transmission.</div>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
              <HardDrive className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900">Encrypted Local Persistence</div>
                <div className="text-[11px] text-slate-500">IndexedDB local database caches your active sessions securely.</div>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
              <Cpu className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900">Client-Side AI & OCR Inference</div>
                <div className="text-[11px] text-slate-500">Tesseract.js WebAssembly and local NLP engine extract text without third-party API exposure.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive API Playground */}
        <div className="card p-6 space-y-4 bg-slate-900 text-white rounded-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-brand-400" />
              <h3 className="font-bold text-sm text-white">Interactive REST Playground</h3>
            </div>
            <select
              value={selectedEndpoint}
              onChange={(e) => setSelectedEndpoint(e.target.value as any)}
              className="bg-slate-800 border border-slate-700 text-white text-xs px-2.5 py-1.5 rounded-xl outline-none"
            >
              <option value="merge">POST /api/pdf/merge</option>
              <option value="compress">POST /api/pdf/compress</option>
              <option value="watermark">POST /api/pdf/watermark</option>
              <option value="ocr">POST /api/pdf/ocr</option>
              <option value="ai">POST /api/ai/chat</option>
            </select>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto">
            <pre>{getCurlSnippet()}</pre>
          </div>

          <div className="flex justify-end">
            <button
              onClick={executeApiPlayground}
              disabled={isConsoleExecuting}
              className="btn-primary text-xs px-4 py-2 shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {isConsoleExecuting ? 'Sending Request...' : 'Send API Test Request'}
            </button>
          </div>

          {apiConsoleResponse && (
            <div className="space-y-1 pt-2 animate-fade-in">
              <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                HTTP Response 200 OK:
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-emerald-300 max-h-48 overflow-y-auto">
                <pre>{apiConsoleResponse}</pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* System Audit Trail Logs */}
      <div className="card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900">Security & Compliance Audit Trail</h3>
          <span className="badge badge-teal">Immutable Logs</span>
        </div>

        <div className="divide-y divide-slate-100">
          {activityLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-800">{log.action}</div>
                <div className="text-[10px] text-slate-400">{log.documentName} • {log.details || 'Verified'}</div>
              </div>
              <div className="text-right">
                <span className="badge badge-green text-[9px] uppercase">{log.status}</span>
                <div className="text-[10px] text-slate-400 mt-0.5">{new Date(log.timestamp).toLocaleTimeString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
