import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCw,
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  Moon,
  Sun,
  LayoutGrid,
  Sparkles,
  PenTool,
  Bookmark,
  FileText,
  X,
  Share2,
  Layers,
  ArrowLeft
} from 'lucide-react';
import { useDocumentStore } from '../../stores/documentStore';
import { useUserStore } from '../../stores/userStore';
import { renderPageToCanvas, generatePageThumbnail } from '../../services/pdfRenderer';
import { AiAssistantPanel } from '../ai/AiAssistantPanel';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';

export const PdfViewer: React.FC = () => {
  const {
    id,
    name,
    bytes,
    pageCount,
    currentPage,
    zoom,
    rotation,
    viewMode,
    darkMode,
    pages,
    searchQuery,
    searchResults,
    currentSearchMatchIndex,
    sidebarOpen,
    isAiPanelOpen,
    setCurrentPage,
    setZoom,
    rotateClockwise,
    setViewMode,
    toggleDarkMode,
    setSearchQuery,
    nextSearchMatch,
    prevSearchMatch,
    toggleSidebar,
    toggleAiPanel,
    setAiPanelOpen,
  } = useDocumentStore();

  const { setCurrentView, addToast } = useUserStore();
  const [thumbnails, setThumbnails] = useState<Record<number, string>>({});
  const canvasRefs = useRef<Record<number, HTMLCanvasElement | null>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Render pages when bytes, zoom, rotation change
  const renderPages = useCallback(async () => {
    if (!bytes || pages.length === 0) return;

    if (viewMode === 'continuous') {
      for (const page of pages) {
        const canvas = canvasRefs.current[page.pageNumber];
        if (canvas) {
          try {
            await renderPageToCanvas(bytes, page.pageNumber, canvas, zoom, rotation);
          } catch (err) {
            console.warn(`Failed rendering page ${page.pageNumber}:`, err);
          }
        }
      }
    } else {
      const canvas = canvasRefs.current[currentPage];
      if (canvas) {
        try {
          await renderPageToCanvas(bytes, currentPage, canvas, zoom, rotation);
        } catch (err) {
          console.warn(`Failed rendering page ${currentPage}:`, err);
        }
      }
    }
  }, [bytes, pages, zoom, rotation, viewMode, currentPage]);

  useEffect(() => {
    renderPages();
  }, [renderPages]);

  // Load thumbnails for sidebar
  useEffect(() => {
    if (!bytes || pages.length === 0) return;
    let isCancelled = false;

    const loadThumbs = async () => {
      const thumbs: Record<number, string> = {};
      for (const page of pages) {
        if (isCancelled) break;
        const thumbUrl = await generatePageThumbnail(bytes, page.pageNumber, 140);
        if (thumbUrl) thumbs[page.pageNumber] = thumbUrl;
      }
      if (!isCancelled) setThumbnails(thumbs);
    };

    loadThumbs();
    return () => {
      isCancelled = true;
    };
  }, [bytes, pages]);

  const handleDownload = () => {
    if (!bytes) return;
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name || 'document.pdf';
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Download Started' });
  };

  const handlePrint = () => {
    if (!bytes) return;
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = url;
    document.body.appendChild(iframe);
    iframe.onload = () => {
      iframe.contentWindow?.print();
    };
  };

  if (!bytes || pages.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
          <FileText className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">No active document loaded</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Please select a document from your library or upload a new PDF to open the reader.
        </p>
        <button onClick={() => setCurrentView('workspace')} className="btn-primary text-xs px-5 py-2.5">
          Go to Workspace
        </button>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-[calc(100vh-4rem)] overflow-hidden ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100/90 text-slate-900'}`}>
      {/* Viewer Top Toolbar */}
      <div className={`px-3 py-2 border-b flex items-center justify-between gap-2 text-xs flex-shrink-0 backdrop-blur-md ${
        darkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200 shadow-2xs'
      }`}>
        {/* Left: Back to Workspace, Sidebar toggle, Doc Name */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setCurrentView('workspace')}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            title="Back to Workspace"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            onClick={toggleSidebar}
            className={`p-1.5 rounded-lg border transition-colors ${
              sidebarOpen ? 'bg-brand-50 border-brand-200 text-brand-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            title="Toggle Thumbnails Sidebar"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 max-w-[150px] sm:max-w-xs truncate">
            <span className="font-semibold text-xs truncate" title={name}>{name}</span>
            <span className="badge badge-teal text-[10px] py-0 hidden sm:inline-flex">{pageCount} Pages</span>
          </div>
        </div>

        {/* Center: Page Jump Navigation, Zoom Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Page Navigation */}
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="p-1 text-slate-600 hover:bg-white rounded-lg disabled:opacity-30"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-semibold px-1 text-slate-700 dark:text-slate-200">
              {currentPage} / {pageCount}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(pageCount, currentPage + 1))}
              disabled={currentPage >= pageCount}
              className="p-1 text-slate-600 hover:bg-white rounded-lg disabled:opacity-30"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Zoom controls */}
          <div className="hidden md:flex items-center gap-1 bg-slate-50 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setZoom((z) => Math.max(0.4, z - 0.15))}
              className="p-1 text-slate-600 hover:bg-white rounded-lg"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-semibold px-1 text-slate-700 dark:text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(3.0, z + 0.15))}
              className="p-1 text-slate-600 hover:bg-white rounded-lg"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Rotation */}
          <button
            onClick={rotateClockwise}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50"
            title="Rotate 90° Clockwise"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Action Tools: Search, Dark Mode, Canvas Editor, AI Assistant, Download */}
        <div className="flex items-center gap-1.5">
          {/* In-doc Search Trigger */}
          <button
            onClick={() => setIsSearching(!isSearching)}
            className={`p-1.5 rounded-lg border transition-colors ${
              isSearching ? 'bg-brand-50 border-brand-200 text-brand-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            title="Search Text in Document"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Dark Mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            title="Toggle Reader Dark Mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Switch to Canvas Editor */}
          <button
            onClick={() => setCurrentView('editor')}
            className="btn-outline text-xs px-2.5 py-1.5 hidden sm:inline-flex"
            title="Open in Visual Canvas Editor"
          >
            <PenTool className="w-3.5 h-3.5 text-brand-600" />
            <span>Editor</span>
          </button>

          {/* AI Assistant Button */}
          <button
            onClick={toggleAiPanel}
            className={`btn px-3 py-1.5 text-xs font-semibold rounded-xl shadow-xs transition-all ${
              isAiPanelOpen
                ? 'bg-gradient-to-r from-brand-600 to-teal-500 text-white shadow-md'
                : 'bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Insights</span>
          </button>

          {/* Print & Download */}
          <button
            onClick={handlePrint}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 hidden sm:block"
            title="Print PDF"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownload}
            className="btn-primary text-xs px-2.5 py-1.5"
            title="Download PDF"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Download</span>
          </button>
        </div>
      </div>

      {/* In-Document Search Overlay Bar if active */}
      {isSearching && (
        <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between text-xs gap-3 shadow-md animate-slide-down">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-brand-400" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search keyword in this PDF..."
              className="bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg outline-none w-full placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2">
            {searchResults.length > 0 ? (
              <span className="text-[11px] text-brand-300">
                Match {currentSearchMatchIndex + 1} of {searchResults.length} page(s)
              </span>
            ) : searchQuery ? (
              <span className="text-[11px] text-slate-400">No matches found</span>
            ) : null}

            <button
              onClick={prevSearchMatch}
              disabled={searchResults.length === 0}
              className="p-1 bg-slate-800 rounded hover:bg-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={nextSearchMatch}
              disabled={searchResults.length === 0}
              className="p-1 bg-slate-800 rounded hover:bg-slate-700 disabled:opacity-40"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setIsSearching(false)} className="p-1 text-slate-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Body: Thumbnail Sidebar + Canvas Pages + AI Sidepanel */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Thumbnail Strip Sidebar */}
        {sidebarOpen && (
          <aside aria-label="Page Thumbnails" className={`w-44 sm:w-56 border-r flex flex-col flex-shrink-0 overflow-y-auto p-3 space-y-3 ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-1">
              Page Thumbnails
            </div>
            {pages.map((p) => {
              const isSelected = currentPage === p.pageNumber;
              const thumbUrl = thumbnails[p.pageNumber];
              return (
                <div
                  key={p.pageNumber}
                  onClick={() => setCurrentPage(p.pageNumber)}
                  className={`p-2 rounded-xl cursor-pointer border transition-all text-center space-y-1.5 ${
                    isSelected
                      ? 'border-brand-500 bg-brand-50/50 shadow-xs ring-2 ring-brand-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white dark:bg-slate-800'
                  }`}
                >
                  <div className="aspect-[1/1.4] bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden flex items-center justify-center">
                    {thumbUrl ? (
                      <img src={thumbUrl} alt={`Page ${p.pageNumber}`} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-[10px] text-slate-400">P. {p.pageNumber}</span>
                    )}
                  </div>
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Page {p.pageNumber}
                  </div>
                </div>
              );
            })}
          </aside>
        )}

        {/* Central PDF Canvas Document Stage */}
        <div
          ref={containerRef}
          className="flex-1 overflow-y-auto overflow-x-auto p-4 sm:p-8 flex flex-col items-center gap-6"
        >
          {viewMode === 'continuous' ? (
            pages.map((page) => (
              <div
                key={page.pageNumber}
                className="relative bg-white shadow-xl rounded-sm transition-transform duration-100"
                style={{
                  filter: darkMode ? 'invert(0.9) hue-rotate(180deg)' : 'none',
                }}
              >
                <canvas
                  ref={(el) => (canvasRefs.current[page.pageNumber] = el)}
                  className="block shadow-md"
                />
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-slate-400 font-medium select-none">
                  Page {page.pageNumber} of {pageCount}
                </div>
              </div>
            ))
          ) : (
            <div
              className="relative bg-white shadow-xl rounded-sm transition-transform duration-100"
              style={{
                filter: darkMode ? 'invert(0.9) hue-rotate(180deg)' : 'none',
              }}
            >
              <canvas
                ref={(el) => (canvasRefs.current[currentPage] = el)}
                className="block shadow-md"
              />
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-slate-400 font-medium select-none">
                Page {currentPage} of {pageCount}
              </div>
            </div>
          )}
        </div>

        {/* Right AI Assistant Sidepanel (Responsive Slide-Over on Mobile) */}
        {isAiPanelOpen && (
          <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 sm:relative border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex-shrink-0 shadow-2xl animate-slide-up sm:animate-fade-in">
            <AiAssistantPanel onClose={() => setAiPanelOpen(false)} />
          </div>
        )}
      </div>
    </div>
  );
};
