import React from 'react';
import { FileText, Shield, Lock, Server, HeartHandshake, AlertCircle } from 'lucide-react';
import { useUserStore } from '../../stores/userStore';

export const Footer: React.FC = () => {
  const { setCurrentView, openTool } = useUserStore();

  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-auto pb-16 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-white font-bold text-base tracking-tight">DocuVerse SaaS</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              The unified document workspace. Edit, merge, split, compress, annotate, e-sign, OCR, and AI-analyze PDF documents with local-first security.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="badge bg-slate-800 text-slate-300 ring-1 ring-slate-700 text-[10px]">
                <Shield className="w-3 h-3 text-emerald-400" /> AES-256 Local Encrypted
              </span>
              <span className="badge bg-slate-800 text-slate-300 ring-1 ring-slate-700 text-[10px]">
                <Lock className="w-3 h-3 text-brand-400" /> HIPAA / GDPR Compliant
              </span>
            </div>
          </div>

          {/* Quick Tools */}
          <div>
            <h4 className="text-white font-semibold mb-3 uppercase tracking-wider text-[11px]">Popular Tools</h4>
            <ul className="space-y-2">
              <li><button onClick={() => openTool('merge-pdf')} className="hover:text-white transition-colors">Merge PDF</button></li>
              <li><button onClick={() => openTool('split-pdf')} className="hover:text-white transition-colors">Split & Extract</button></li>
              <li><button onClick={() => openTool('compress-pdf')} className="hover:text-white transition-colors">Compress PDF</button></li>
              <li><button onClick={() => openTool('edit-pdf')} className="hover:text-white transition-colors">Interactive Editor</button></li>
              <li><button onClick={() => openTool('sign-pdf')} className="hover:text-white transition-colors">E-Signature Pad</button></li>
              <li><button onClick={() => openTool('ocr-pdf')} className="hover:text-white transition-colors">OCR Scanned PDF</button></li>
            </ul>
          </div>

          {/* Platform Views */}
          <div>
            <h4 className="text-white font-semibold mb-3 uppercase tracking-wider text-[11px]">Workspace</h4>
            <ul className="space-y-2">
              <li><button onClick={() => setCurrentView('workspace')} className="hover:text-white transition-colors">Document Library</button></li>
              <li><button onClick={() => setCurrentView('comparison')} className="hover:text-white transition-colors">Compare Two PDFs</button></li>
              <li><button onClick={() => setCurrentView('scanner')} className="hover:text-white transition-colors">Camera Scanner</button></li>
              <li><button onClick={() => setCurrentView('workflows')} className="hover:text-white transition-colors">Smart Workflows</button></li>
              <li><button onClick={() => setCurrentView('admin')} className="hover:text-white transition-colors">Developer REST API</button></li>
            </ul>
          </div>

          {/* Security & Support */}
          <div>
            <h4 className="text-white font-semibold mb-3 uppercase tracking-wider text-[11px]">Trust & Health</h4>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-slate-300">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-[11px] font-medium text-emerald-400">All Systems Operational</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Zero cloud upload leak: Client-side WebAssembly & WebWorkers process sensitive files directly on your device.
              </p>
            </div>
          </div>
        </div>

        {/* Prominent Disclaimer */}
        <div className="border-t border-slate-800 pt-6 pb-4">
          <div className="bg-slate-850 rounded-xl p-4 border border-slate-800 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-400 leading-relaxed">
              <span className="text-slate-200 font-semibold">Important Regulatory & Medical Notice:</span> DocuVerse is designed for clinical reference, educational analysis, and business productivity. Content generated or modified by AI tools and calculators should be independently verified by certified personnel before official healthcare or legal execution.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between text-slate-400 text-[11px] pt-4 gap-2">
          <div>© 2026 DocuVerse Cloud Technologies. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-slate-300 cursor-pointer">Security Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
