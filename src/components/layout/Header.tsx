import React from 'react';
import {
  FileText,
  Search,
  Sparkles,
  Layers,
  Camera,
  GitCompare,
  Code,
  Shield,
  FolderKanban,
  PenTool,
  SlidersHorizontal,
  ChevronDown,
  Crown,
  Plus
} from 'lucide-react';
import { useUserStore, AppView } from '../../stores/userStore';
import { useDocumentStore } from '../../stores/documentStore';

export const Header: React.FC = () => {
  const { currentView, setCurrentView, setCommandPaletteOpen, subscription, upgradePlan } = useUserStore();
  const { id: docId, name: docName, pages } = useDocumentStore();

  const navItems: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'workspace', label: 'Workspace', icon: FolderKanban },
    { id: 'tools', label: 'All Tools', icon: Layers },
    { id: 'comparison', label: 'Compare', icon: GitCompare },
    { id: 'scanner', label: 'Scanner', icon: Camera },
    { id: 'workflows', label: 'Workflows', icon: SlidersHorizontal },
    { id: 'admin', label: 'API & Admin', icon: Code },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo & Tagline */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={() => setCurrentView('landing')}
              className="flex items-center gap-2.5 group focus:outline-none"
              title="DocuVerse Home"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-600 to-teal-400 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900 tracking-tight text-base sm:text-lg">DocuVerse</span>
                  <span className="badge badge-teal text-[10px] py-0 px-1.5 font-semibold">SAAS</span>
                </div>
                <p className="hidden md:block text-[11px] text-slate-500 font-medium -mt-0.5">
                  Universal PDF & AI Document Intelligence
                </p>
              </div>
            </button>
          </div>

          {/* Global Search Bar trigger */}
          <div className="flex-1 max-w-md mx-2 hidden sm:block">
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50/80 text-slate-500 text-xs hover:bg-slate-100 hover:border-slate-300 transition-all shadow-xs"
            >
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-600 font-normal">Search tools, documents, or OCR text...</span>
              </div>
              <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-white border border-slate-200 rounded shadow-2xs">
                Ctrl+K
              </kbd>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Menu: Active Doc status, Subscription Plan, New Action */}
          <div className="flex items-center gap-2">
            {/* Active Document button if loaded */}
            {docId && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentView('viewer')}
                  className={`btn-outline text-xs px-2.5 py-1.5 ${
                    currentView === 'viewer' ? 'border-brand-500 text-brand-700 bg-brand-50/50' : ''
                  }`}
                  title={docName}
                >
                  <FileText className="w-3.5 h-3.5 text-brand-600" />
                  <span className="max-w-[110px] truncate font-medium">{docName}</span>
                  <span className="badge badge-teal py-0 px-1 text-[10px]">{pages.length}p</span>
                </button>

                <button
                  onClick={() => setCurrentView('editor')}
                  className={`btn-outline text-xs px-2 py-1.5 ${
                    currentView === 'editor' ? 'border-brand-500 text-brand-700 bg-brand-50/50' : ''
                  }`}
                  title="Open in Canvas Editor"
                >
                  <PenTool className="w-3.5 h-3.5 text-brand-600" />
                  <span className="hidden xl:inline">Editor</span>
                </button>
              </div>
            )}

            {/* Plan Badge / Upgrade trigger */}
            <div className="relative group">
              <button
                onClick={() => {
                  const nextPlan = subscription.plan === 'free' ? 'pro' : subscription.plan === 'pro' ? 'business' : 'free';
                  upgradePlan(nextPlan);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-teal-200 bg-teal-50/80 text-brand-800 text-xs font-semibold hover:bg-teal-100/90 transition-all shadow-xs"
                title="Click to toggle subscription plan demo"
              >
                <Crown className="w-3.5 h-3.5 text-brand-600" />
                <span className="uppercase tracking-wider text-[11px]">{subscription.plan}</span>
              </button>
            </div>

            {/* Mobile Search Icon */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="sm:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              title="Search"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
