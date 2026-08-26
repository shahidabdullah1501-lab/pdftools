import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, Layers, FileText, ArrowRight, Sparkles, Plus, Folder } from 'lucide-react';
import { useUserStore } from '../../stores/userStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useDocumentStore } from '../../stores/documentStore';
import { TOOL_REGISTRY } from '../../data/toolRegistry';
import { SAMPLE_DOCUMENTS } from '../../data/sampleDocuments';

export const GlobalSearchModal: React.FC = () => {
  const { isCommandPaletteOpen, setCommandPaletteOpen, setCurrentView, openTool } = useUserStore();
  const { documents, loadSampleDocument } = useWorkspaceStore();
  const { loadDocument } = useDocumentStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      }
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  // Reset query on open
  useEffect(() => {
    if (isCommandPaletteOpen) setQuery('');
  }, [isCommandPaletteOpen]);

  const filteredTools = useMemo(() => {
    if (!query) return TOOL_REGISTRY.slice(0, 6);
    const q = query.toLowerCase();
    return TOOL_REGISTRY.filter(
      (t) => t.name.toLowerCase().includes(q) || t.shortDesc.toLowerCase().includes(q) || t.category.includes(q)
    );
  }, [query]);

  const filteredDocs = useMemo(() => {
    const q = query.toLowerCase();
    return documents.filter((d) => !d.isDeleted && (!q || d.name.toLowerCase().includes(q) || d.tags.some(t => t.toLowerCase().includes(q))));
  }, [documents, query]);

  if (!isCommandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-down">
        {/* Search input bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 gap-3">
          <Search className="w-5 h-5 text-brand-600 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search PDF tools, documents, tags, or sample files (e.g. merge, cardiology, compress)..."
            className="w-full text-sm outline-none placeholder-slate-400 text-slate-800 bg-transparent"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="text-xs px-2 py-1 bg-slate-100 rounded-md text-slate-500 hover:bg-slate-200"
          >
            Esc
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {/* Tools Section */}
          {filteredTools.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> PDF Tools & Features
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {filteredTools.map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => {
                      setCommandPaletteOpen(false);
                      openTool(tool.id);
                    }}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-brand-50/70 border border-transparent hover:border-brand-200/60 text-left transition-all group"
                  >
                    <div className="p-1.5 rounded-lg bg-slate-100 text-brand-700 group-hover:bg-brand-100 flex-shrink-0 mt-0.5">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-900 group-hover:text-brand-900 flex items-center justify-between">
                        <span className="truncate">{tool.name}</span>
                        {tool.badge && (
                          <span className="badge badge-teal text-[9px] py-0 px-1">{tool.badge}</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{tool.shortDesc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Workspace Documents */}
          {filteredDocs.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1.5 flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5" /> Workspace Documents ({filteredDocs.length})
              </div>
              <div className="space-y-1">
                {filteredDocs.slice(0, 5).map((doc) => (
                  <button
                    key={doc.id}
                    onClick={async () => {
                      setCommandPaletteOpen(false);
                      const res = await loadSampleDocument(doc.id);
                      await loadDocument(doc.id, doc.name, res.bytes);
                      setCurrentView('viewer');
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100/80 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-brand-600 flex-shrink-0" />
                      <div className="truncate">
                        <div className="text-xs font-medium text-slate-900 group-hover:text-brand-700 truncate">
                          {doc.name}
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-2">
                          <span>{doc.pageCount} pages</span>
                          <span>•</span>
                          <span>{(doc.sizeBytes / 1024).toFixed(0)} KB</span>
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Instant Sample PDF Launcher */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Instant Test Sample Documents
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {SAMPLE_DOCUMENTS.map((sample) => (
                <button
                  key={sample.id}
                  onClick={async () => {
                    setCommandPaletteOpen(false);
                    const res = await loadSampleDocument(sample.id);
                    await loadDocument(sample.id, sample.name, res.bytes);
                    setCurrentView('viewer');
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50/50 text-left transition-all"
                >
                  <div className="text-xs font-semibold text-slate-900 truncate">{sample.name}</div>
                  <div className="text-[10px] text-brand-700 capitalize mt-0.5">{sample.category} • {sample.pageCount}p</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Tip: Press <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded text-slate-600">↑</kbd> <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded text-slate-600">↓</kbd> to navigate, <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded text-slate-600">Enter</kbd> to open</span>
          <span className="badge badge-teal py-0">Client-side processing</span>
        </div>
      </div>
    </div>
  );
};
