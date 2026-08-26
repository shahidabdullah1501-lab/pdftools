import { create } from 'zustand';
import { PageInfo, PageRotation, DocumentMetadata, EditorAnnotation } from '../types/pdf';
import { extractPdfPagesInfo } from '../services/pdfRenderer';
import { savePdfBytesToStorage } from '../services/storageEngine';

interface DocumentState {
  id: string | null;
  name: string;
  bytes: Uint8Array | null;
  pageCount: number;
  currentPage: number;
  zoom: number; // 0.5 to 3.0
  rotation: PageRotation;
  viewMode: 'continuous' | 'single' | 'two-page';
  fitMode: 'custom' | 'fit-width' | 'fit-page';
  darkMode: boolean;
  pages: PageInfo[];
  metadata: DocumentMetadata | null;
  annotations: EditorAnnotation[];
  isLoading: boolean;
  searchQuery: string;
  searchResults: { page: number; matchCount: number }[];
  currentSearchMatchIndex: number;
  sidebarOpen: boolean;
  sidebarTab: 'thumbnails' | 'outline' | 'bookmarks' | 'annotations';
  isAiPanelOpen: boolean;

  // Actions
  loadDocument: (id: string, name: string, bytes: Uint8Array) => Promise<void>;
  setCurrentPage: (page: number) => void;
  setZoom: (zoom: number | ((prev: number) => number)) => void;
  setRotation: (rotation: PageRotation) => void;
  rotateClockwise: () => void;
  setViewMode: (mode: 'continuous' | 'single' | 'two-page') => void;
  setFitMode: (mode: 'custom' | 'fit-width' | 'fit-page') => void;
  toggleDarkMode: () => void;
  setSearchQuery: (query: string) => void;
  nextSearchMatch: () => void;
  prevSearchMatch: () => void;
  toggleSidebar: () => void;
  setSidebarTab: (tab: 'thumbnails' | 'outline' | 'bookmarks' | 'annotations') => void;
  toggleAiPanel: () => void;
  setAiPanelOpen: (open: boolean) => void;
  updateBytes: (bytes: Uint8Array) => Promise<void>;
  clearDocument: () => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  id: null,
  name: '',
  bytes: null,
  pageCount: 0,
  currentPage: 1,
  zoom: 1.0,
  rotation: 0,
  viewMode: 'continuous',
  fitMode: 'fit-width',
  darkMode: false,
  pages: [],
  metadata: null,
  annotations: [],
  isLoading: false,
  searchQuery: '',
  searchResults: [],
  currentSearchMatchIndex: 0,
  sidebarOpen: true,
  sidebarTab: 'thumbnails',
  isAiPanelOpen: false,

  loadDocument: async (id, name, bytes) => {
    set({ isLoading: true, id, name, bytes });
    try {
      const pages = await extractPdfPagesInfo(bytes);
      const metadata: DocumentMetadata = {
        title: name,
        pageCount: pages.length,
        fileSizeBytes: bytes.byteLength,
        creationDate: new Date(),
      };

      set({
        id,
        name,
        bytes,
        pages,
        pageCount: pages.length,
        currentPage: 1,
        metadata,
        isLoading: false,
      });

      // Also persist to IndexedDB in background
      await savePdfBytesToStorage(id, bytes);
    } catch (err) {
      console.error('Error loading PDF document:', err);
      set({ isLoading: false });
    }
  },

  setCurrentPage: (currentPage) => {
    const { pageCount } = get();
    if (currentPage >= 1 && currentPage <= Math.max(pageCount, 1)) {
      set({ currentPage });
    }
  },

  setZoom: (zoomOrFn) => {
    set((state) => {
      const newZoom = typeof zoomOrFn === 'function' ? zoomOrFn(state.zoom) : zoomOrFn;
      const clamped = Math.min(Math.max(newZoom, 0.4), 3.0);
      return { zoom: clamped, fitMode: 'custom' };
    });
  },

  setRotation: (rotation) => set({ rotation }),

  rotateClockwise: () => {
    set((state) => ({
      rotation: (((state.rotation + 90) % 360) as PageRotation),
    }));
  },

  setViewMode: (viewMode) => set({ viewMode }),
  setFitMode: (fitMode) => set({ fitMode }),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

  setSearchQuery: (query) => {
    const { pages } = get();
    if (!query.trim()) {
      set({ searchQuery: '', searchResults: [], currentSearchMatchIndex: 0 });
      return;
    }

    const q = query.toLowerCase();
    const results: { page: number; matchCount: number }[] = [];

    pages.forEach((p) => {
      if (p.text) {
        const count = (p.text.toLowerCase().match(new RegExp(q, 'g')) || []).length;
        if (count > 0) {
          results.push({ page: p.pageNumber, matchCount: count });
        }
      }
    });

    set({
      searchQuery: query,
      searchResults: results,
      currentSearchMatchIndex: 0,
      currentPage: results[0]?.page || get().currentPage,
    });
  },

  nextSearchMatch: () => {
    const { searchResults, currentSearchMatchIndex } = get();
    if (searchResults.length === 0) return;
    const nextIdx = (currentSearchMatchIndex + 1) % searchResults.length;
    set({
      currentSearchMatchIndex: nextIdx,
      currentPage: searchResults[nextIdx].page,
    });
  },

  prevSearchMatch: () => {
    const { searchResults, currentSearchMatchIndex } = get();
    if (searchResults.length === 0) return;
    const prevIdx = (currentSearchMatchIndex - 1 + searchResults.length) % searchResults.length;
    set({
      currentSearchMatchIndex: prevIdx,
      currentPage: searchResults[prevIdx].page,
    });
  },

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarTab: (sidebarTab) => set({ sidebarTab, sidebarOpen: true }),
  toggleAiPanel: () => set((state) => ({ isAiPanelOpen: !state.isAiPanelOpen })),
  setAiPanelOpen: (isAiPanelOpen) => set({ isAiPanelOpen }),

  updateBytes: async (newBytes) => {
    const { id, name } = get();
    if (!id) return;
    const pages = await extractPdfPagesInfo(newBytes);
    set({
      bytes: newBytes,
      pages,
      pageCount: pages.length,
    });
    await savePdfBytesToStorage(id, newBytes);
  },

  clearDocument: () => {
    set({
      id: null,
      name: '',
      bytes: null,
      pageCount: 0,
      currentPage: 1,
      pages: [],
      metadata: null,
      annotations: [],
      searchQuery: '',
      searchResults: [],
    });
  },
}));
