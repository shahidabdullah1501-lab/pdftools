import React, { useState } from 'react';
import {
  FileText,
  Sparkles,
  Zap,
  Shield,
  Layers,
  ArrowRight,
  CheckCircle2,
  Lock,
  Camera,
  GitCompare,
  SlidersHorizontal,
  Download,
  PenTool,
  ScanText,
  Crown,
  ChevronDown,
  Play
} from 'lucide-react';
import { useUserStore } from '../../stores/userStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useDocumentStore } from '../../stores/documentStore';
import { FileUploadZone } from '../../components/common/FileUploadZone';
import { TOOL_REGISTRY } from '../../data/toolRegistry';
import { SAMPLE_DOCUMENTS } from '../../data/sampleDocuments';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';

export const LandingPage: React.FC = () => {
  const { setCurrentView, openTool, upgradePlan } = useUserStore();
  const { loadSampleDocument } = useWorkspaceStore();
  const { loadDocument } = useDocumentStore();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const handleTestSample = async (sampleId: string) => {
    const { doc, bytes } = await loadSampleDocument(sampleId);
    await loadDocument(doc.id, doc.name, bytes);
    setCurrentView('viewer');
  };

  const faqs = [
    {
      q: 'Are my confidential documents uploaded to third-party cloud servers?',
      a: 'No! All core PDF operations (merging, splitting, compression, signing, watermarking, redaction, and OCR) execute locally in your web browser using WebAssembly and client-side workers. Your sensitive medical and business records remain completely private on your device.'
    },
    {
      q: 'How does the AI Document Assistant work without leaking PHI/PII?',
      a: 'Our AI engine supports local in-browser contextual NLP synthesis by default. If you choose to connect custom OpenAI, Claude, or Gemini API keys, all requests can be anonymized and sent directly from your browser to your own tenant.'
    },
    {
      q: 'Can I edit, fill forms, and e-sign legally binding documents?',
      a: 'Yes. DocuVerse includes an interactive canvas-based PDF editor, AcroForm filler, and legal e-signature pad with audit timestamps and download verification.'
    },
    {
      q: 'What file formats can be converted to and from PDF?',
      a: 'You can convert images (PNG, JPG, WebP), Markdown documentation, plain text files, camera scans, and HTML directly into PDF format, and export PDF pages back to high-res images and extracted text.'
    }
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Top Medical & Regulatory Disclaimer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <DisclaimerBanner />
      </div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-12 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-teal-200 bg-teal-50/80 text-brand-800 text-xs font-semibold mb-6 shadow-2xs animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-brand-600" />
          <span>Next-Generation Universal PDF & AI Document OS</span>
          <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
          <span className="text-teal-600 font-normal">v2026.1 Release</span>
        </div>

        <h1 className="text-display font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
          Everything You Need to Work With{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-teal-500 to-emerald-600">
            PDFs & Clinical Docs.
          </span>
        </h1>

        <p className="mt-4 sm:mt-6 text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Edit, convert, compress, sign, organize, OCR, and AI-analyze your documents — all in one blazing-fast, mobile-first workspace with local client-side security.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setCurrentView('workspace')}
            className="btn-primary text-sm sm:text-base px-6 sm:px-8 py-3.5 shadow-md hover:shadow-lg"
          >
            <FileText className="w-5 h-5" />
            Start Working With PDFs
          </button>
          <button
            onClick={() => setCurrentView('tools')}
            className="btn-outline text-sm sm:text-base px-6 py-3.5"
          >
            <Layers className="w-5 h-5 text-brand-600" />
            Explore 40+ PDF Tools
          </button>
        </div>

        {/* Quick File Upload & Instant Test Sample Zone */}
        <div className="mt-10 sm:mt-14 max-w-3xl mx-auto text-left">
          <FileUploadZone />
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="section-title text-brand-600 mb-2">Complete Toolkit</div>
          <h2 className="text-heading font-bold text-slate-900">
            One Unified Operating System for All Documents
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            No more switching between 10 different converter websites. Everything runs in one cohesive app.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card p-6 border-slate-200/90 hover:border-brand-300 hover:shadow-card-hover transition-all">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
              <PenTool className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Interactive Canvas Editor</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Add text, shapes, arrows, stamps, freehand pen, highlights, and blackout confidential data permanently.
            </p>
            <button
              onClick={() => openTool('edit-pdf')}
              className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1"
            >
              Open Editor <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="card p-6 border-slate-200/90 hover:border-brand-300 hover:shadow-card-hover transition-all">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">AI Document Intelligence</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Summarize pages, ask questions with clickable page citations, extract deadlines, and generate study flashcards.
            </p>
            <button
              onClick={() => openTool('ai-assistant')}
              className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1"
            >
              Try AI Assistant <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="card p-6 border-slate-200/90 hover:border-brand-300 hover:shadow-card-hover transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <ScanText className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Client-Side OCR</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Extract editable, searchable text from scanned clinical charts and photos in seconds using Tesseract WebAssembly.
            </p>
            <button
              onClick={() => openTool('ocr-pdf')}
              className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1"
            >
              Run OCR <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="card p-6 border-slate-200/90 hover:border-brand-300 hover:shadow-card-hover transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Document Comparison</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Compare two PDF revisions side-by-side with automatic text diff highlighting and AI revision summary.
            </p>
            <button
              onClick={() => setCurrentView('comparison')}
              className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1"
            >
              Compare PDFs <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Popular Tools Catalog Preview */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="section-title text-brand-600 mb-1">Toolkit Library</div>
              <h2 className="text-heading font-bold text-slate-900">
                Most Popular PDF Operations
              </h2>
            </div>
            <button
              onClick={() => setCurrentView('tools')}
              className="btn-primary text-xs px-4 py-2"
            >
              View All 40+ Tools <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TOOL_REGISTRY.slice(0, 9).map((tool) => (
              <div
                key={tool.id}
                onClick={() => openTool(tool.id)}
                className="card-interactive p-4 bg-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 flex-shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  {tool.badge && (
                    <span className="badge badge-teal text-[10px]">{tool.badge}</span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 mt-3">{tool.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {tool.shortDesc}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-brand-600 font-semibold">
                  <span>Launch Tool</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security & Compliance Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 text-white p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5" /> Zero Server-Side File Exposure
            </div>
            <h2 className="text-heading font-extrabold sm:text-2xl text-white">
              Enterprise Grade Security & Local Data Protection
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              DocuVerse utilizes client-side WebAssembly rendering, browser-contained IndexedDB caching, and zero-knowledge architecture. Uploaded files do not touch external storage without explicit user authorization.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="text-emerald-400 font-bold text-sm">AES-256</div>
                <div className="text-[11px] text-slate-400">At-rest encryption</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="text-brand-400 font-bold text-sm">HIPAA & GDPR</div>
                <div className="text-[11px] text-slate-400">Privacy ready</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="text-teal-400 font-bold text-sm">100% Client-Side</div>
                <div className="text-[11px] text-slate-400">WebAssembly engine</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="section-title text-brand-600 mb-1">Flexible Pricing</div>
          <h2 className="text-heading font-bold text-slate-900">
            Simple, Transparent Plans for Every Team
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Start free, upgrade anytime. No lock-in contracts.
          </p>

          <div className="mt-6 inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                billingCycle === 'monthly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                billingCycle === 'yearly' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-500'
              }`}
            >
              <span>Yearly (Save 25%)</span>
              <span className="badge badge-teal py-0 px-1 text-[9px]">Best Value</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Free Tier */}
          <div className="card p-6 border-slate-200 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Free Tier</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">$0</div>
              <p className="text-xs text-slate-500 mt-1">Essential PDF utilities for personal use.</p>

              <ul className="mt-6 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Standard PDF Merge & Split</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Basic Page Rotation & Numbering</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Up to 20 documents / month</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 500 MB Local Storage</li>
              </ul>
            </div>
            <button
              onClick={() => upgradePlan('free')}
              className="btn-outline w-full mt-8 text-xs py-2.5"
            >
              Current Plan
            </button>
          </div>

          {/* Pro Tier (Featured) */}
          <div className="card p-6 border-brand-500 shadow-card-hover ring-2 ring-brand-500/30 flex flex-col justify-between relative bg-white">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="badge badge-teal font-bold px-3 py-1 shadow-xs uppercase tracking-wider text-[10px]">
                Most Popular
              </span>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-brand-700">Professional</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                {billingCycle === 'yearly' ? '$12' : '$16'}{' '}
                <span className="text-xs font-normal text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">For clinicians, researchers, and professionals.</p>

              <ul className="mt-6 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Full Interactive PDF Canvas Editor</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> AI Document Assistant & Summaries</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> High-Accuracy Client-Side OCR</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Document Comparison & Visual Diff</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Multi-File Batch Queue</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 10 GB Storage • 500 Docs / Month</li>
              </ul>
            </div>
            <button
              onClick={() => upgradePlan('pro')}
              className="btn-primary w-full mt-8 text-xs py-2.5 shadow-sm"
            >
              Upgrade to Pro
            </button>
          </div>

          {/* Business Tier */}
          <div className="card p-6 border-slate-200 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Enterprise</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                {billingCycle === 'yearly' ? '$39' : '$49'}{' '}
                <span className="text-xs font-normal text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">For hospitals, clinical teams, and enterprise SaaS.</p>

              <ul className="mt-6 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Everything in Pro Tier</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Unlimited Developer REST API Keys</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Custom Smart Workflow Pipelines</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Audit Log Retention & Compliance Export</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 100 GB Storage • Dedicated Support</li>
              </ul>
            </div>
            <button
              onClick={() => upgradePlan('business')}
              className="btn-secondary w-full mt-8 text-xs py-2.5"
            >
              Upgrade to Business
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="section-title text-brand-600 mb-1">Frequently Asked Questions</div>
          <h2 className="text-heading font-bold text-slate-900">Got Questions? We’ve Got Answers.</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={idx} className="card overflow-hidden">
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-slate-900 hover:bg-slate-50/70 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    activeFaq === idx ? 'rotate-180 text-brand-600' : ''
                  }`}
                />
              </button>
              {activeFaq === idx && (
                <div className="p-4 pt-0 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/40">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-brand-600 text-white p-8 sm:p-12 text-center shadow-xl space-y-4">
          <h2 className="text-heading font-extrabold sm:text-2xl text-white">
            Ready to Experience the Modern PDF Operating System?
          </h2>
          <p className="text-xs sm:text-sm text-teal-100 max-w-xl mx-auto">
            Test any clinical or business PDF document in seconds with zero installation and zero cloud leaks.
          </p>
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => setCurrentView('workspace')}
              className="btn bg-white text-brand-700 hover:bg-teal-50 px-8 py-3 font-bold text-sm shadow-md"
            >
              Open Workspace Now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
