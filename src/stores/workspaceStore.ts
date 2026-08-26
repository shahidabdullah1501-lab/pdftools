import { create } from 'zustand';
import { WorkspaceDocument, WorkspaceFolder, ActivityLog, ShareLink } from '../types/workspace';
import {
  getDocumentsList,
  saveDocumentsList,
  getFoldersList,
  saveFoldersList,
  getActivityLogs,
  saveActivityLogs,
  deletePdfBytesFromStorage,
  savePdfBytesToStorage
} from '../services/storageEngine';
import { SAMPLE_DOCUMENTS, generateSamplePdfBytes } from '../data/sampleDocuments';

interface WorkspaceState {
  documents: WorkspaceDocument[];
  folders: WorkspaceFolder[];
  activityLogs: ActivityLog[];
  shareLinks: ShareLink[];
  activeFolderId: string | null;
  selectedDocIds: string[];
  filterCategory: string;
  searchFilter: string;
  sortBy: 'date' | 'name' | 'size';
  sortDirection: 'asc' | 'desc';
  viewMode: 'grid' | 'list';
  showStarredOnly: boolean;
  showTrashOnly: boolean;
  isLoading: boolean;

  // Actions
  initializeWorkspace: () => Promise<void>;
  addDocument: (doc: WorkspaceDocument, bytes?: Uint8Array) => Promise<void>;
  updateDocument: (id: string, updates: Partial<WorkspaceDocument>) => Promise<void>;
  deleteDocument: (id: string, permanent?: boolean) => Promise<void>;
  restoreDocument: (id: string) => Promise<void>;
  toggleStarDocument: (id: string) => Promise<void>;
  bulkDelete: () => Promise<void>;
  bulkMove: (folderId: string | null) => Promise<void>;
  addFolder: (name: string, color?: string) => Promise<void>;
  deleteFolder: (folderId: string) => Promise<void>;
  setActiveFolderId: (id: string | null) => void;
  setSelectedDocIds: (ids: string[]) => void;
  toggleSelectDoc: (id: string) => void;
  selectAllDocs: () => void;
  clearSelection: () => void;
  setFilterCategory: (category: string) => void;
  setSearchFilter: (query: string) => void;
  setSortBy: (sort: 'date' | 'name' | 'size') => void;
  toggleSortDirection: () => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  setShowStarredOnly: (starred: boolean) => void;
  setShowTrashOnly: (trash: boolean) => void;
  logActivity: (action: string, documentName: string, status?: 'success' | 'warning' | 'error', details?: string) => Promise<void>;
  loadSampleDocument: (sampleId: string) => Promise<{ doc: WorkspaceDocument; bytes: Uint8Array }>;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  documents: [],
  folders: [],
  activityLogs: [],
  shareLinks: [],
  activeFolderId: null,
  selectedDocIds: [],
  filterCategory: 'all',
  searchFilter: '',
  sortBy: 'date',
  sortDirection: 'desc',
  viewMode: 'grid',
  showStarredOnly: false,
  showTrashOnly: false,
  isLoading: false,

  initializeWorkspace: async () => {
    set({ isLoading: true });
    try {
      let docs = await getDocumentsList();
      let folders = await getFoldersList();
      let logs = await getActivityLogs();

      // Seed initial sample folders and documents if empty
      if (folders.length === 0) {
        folders = [
          { id: 'folder-medical', name: 'Clinical & Medical Records', color: '#0d9488', createdAt: Date.now() },
          { id: 'folder-contracts', name: 'Contracts & Legal', color: '#6366f1', createdAt: Date.now() },
          { id: 'folder-financials', name: 'Financial Disclosures', color: '#10b981', createdAt: Date.now() },
        ];
        await saveFoldersList(folders);
      }

      if (docs.length === 0) {
        // Seed default sample documents
        const seedDocs: WorkspaceDocument[] = [
          {
            id: 'sample-medical-clinical',
            name: 'Clinical_Cardiology_Guidelines_2026.pdf',
            sizeBytes: 42100,
            pageCount: 3,
            folderId: 'folder-medical',
            tags: ['Cardiology', 'Clinical', 'Guidelines', 'Protocols'],
            category: 'medical',
            isStarred: true,
            isDeleted: false,
            createdAt: Date.now() - 3600000 * 24 * 2,
            updatedAt: Date.now() - 3600000 * 2,
            lastOpenedAt: Date.now() - 3600000,
            summary: 'Evidence-based acute coronary syndrome management and clinical pathway protocol.',
          },
          {
            id: 'sample-business-contract',
            name: 'Master_SaaS_Service_Agreement_v4.pdf',
            sizeBytes: 38400,
            pageCount: 3,
            folderId: 'folder-contracts',
            tags: ['Contract', 'Legal', 'SaaS', 'Confidential'],
            category: 'contract',
            isStarred: false,
            isDeleted: false,
            createdAt: Date.now() - 3600000 * 24 * 5,
            updatedAt: Date.now() - 3600000 * 24,
            summary: 'Enterprise software licensing agreement with standard confidentiality and SLA terms.',
          },
          {
            id: 'sample-quarterly-financial',
            name: 'Q3_Global_Financial_Performance.pdf',
            sizeBytes: 29800,
            pageCount: 2,
            folderId: 'folder-financials',
            tags: ['Financial', 'Revenue', 'Audit', 'Q3'],
            category: 'financial',
            isStarred: false,
            isDeleted: false,
            createdAt: Date.now() - 3600000 * 24 * 7,
            updatedAt: Date.now() - 3600000 * 24 * 3,
            summary: 'Consolidated revenue metrics, margin expansion, and department operating cash flow.',
          },
        ];

        // Generate sample binaries in IDB
        for (const s of SAMPLE_DOCUMENTS) {
          const bytes = await generateSamplePdfBytes(s.id);
          await savePdfBytesToStorage(s.id, bytes);
        }

        docs = seedDocs;
        await saveDocumentsList(docs);
      }

      if (logs.length === 0) {
        logs = [
          {
            id: 'log-1',
            action: 'Workspace Initialized',
            documentName: 'System Setup',
            timestamp: Date.now(),
            status: 'success',
            details: 'Initialized secure local document store and encryption keys.',
          },
        ];
        await saveActivityLogs(logs);
      }

      set({
        documents: docs,
        folders,
        activityLogs: logs,
        isLoading: false,
      });
    } catch (err) {
      console.error('Failed to initialize workspace:', err);
      set({ isLoading: false });
    }
  },

  addDocument: async (doc, bytes) => {
    const { documents } = get();
    const updated = [doc, ...documents.filter((d) => d.id !== doc.id)];
    set({ documents: updated });
    await saveDocumentsList(updated);
    if (bytes) {
      await savePdfBytesToStorage(doc.id, bytes);
    }
    await get().logActivity('Uploaded document', doc.name, 'success');
  },

  updateDocument: async (id, updates) => {
    const { documents } = get();
    const updated = documents.map((d) => (d.id === id ? { ...d, ...updates, updatedAt: Date.now() } : d));
    set({ documents: updated });
    await saveDocumentsList(updated);
  },

  deleteDocument: async (id, permanent = false) => {
    const { documents } = get();
    const doc = documents.find((d) => d.id === id);
    if (!doc) return;

    if (permanent || doc.isDeleted) {
      const updated = documents.filter((d) => d.id !== id);
      set({ documents: updated });
      await saveDocumentsList(updated);
      await deletePdfBytesFromStorage(id);
      await get().logActivity('Permanently deleted', doc.name, 'warning');
    } else {
      const updated = documents.map((d) => (d.id === id ? { ...d, isDeleted: true } : d));
      set({ documents: updated });
      await saveDocumentsList(updated);
      await get().logActivity('Moved to Trash', doc.name, 'warning');
    }
  },

  restoreDocument: async (id) => {
    const { documents } = get();
    const doc = documents.find((d) => d.id === id);
    if (!doc) return;
    const updated = documents.map((d) => (d.id === id ? { ...d, isDeleted: false } : d));
    set({ documents: updated });
    await saveDocumentsList(updated);
    await get().logActivity('Restored from Trash', doc.name, 'success');
  },

  toggleStarDocument: async (id) => {
    const { documents } = get();
    const doc = documents.find((d) => d.id === id);
    if (!doc) return;
    const updated = documents.map((d) => (d.id === id ? { ...d, isStarred: !d.isStarred } : d));
    set({ documents: updated });
    await saveDocumentsList(updated);
  },

  bulkDelete: async () => {
    const { selectedDocIds, documents, showTrashOnly } = get();
    if (selectedDocIds.length === 0) return;

    if (showTrashOnly) {
      const updated = documents.filter((d) => !selectedDocIds.includes(d.id));
      set({ documents: updated, selectedDocIds: [] });
      await saveDocumentsList(updated);
      for (const id of selectedDocIds) {
        await deletePdfBytesFromStorage(id);
      }
    } else {
      const updated = documents.map((d) => (selectedDocIds.includes(d.id) ? { ...d, isDeleted: true } : d));
      set({ documents: updated, selectedDocIds: [] });
      await saveDocumentsList(updated);
    }
  },

  bulkMove: async (folderId) => {
    const { selectedDocIds, documents } = get();
    if (selectedDocIds.length === 0) return;
    const updated = documents.map((d) => (selectedDocIds.includes(d.id) ? { ...d, folderId } : d));
    set({ documents: updated, selectedDocIds: [] });
    await saveDocumentsList(updated);
  },

  addFolder: async (name, color = '#0d9488') => {
    const { folders } = get();
    const newFolder: WorkspaceFolder = {
      id: `folder-${Date.now()}`,
      name,
      color,
      createdAt: Date.now(),
    };
    const updated = [...folders, newFolder];
    set({ folders: updated });
    await saveFoldersList(updated);
  },

  deleteFolder: async (folderId) => {
    const { folders, documents } = get();
    const updatedFolders = folders.filter((f) => f.id !== folderId);
    const updatedDocs = documents.map((d) => (d.folderId === folderId ? { ...d, folderId: null } : d));
    set({ folders: updatedFolders, documents: updatedDocs });
    await saveFoldersList(updatedFolders);
    await saveDocumentsList(updatedDocs);
  },

  setActiveFolderId: (activeFolderId) => set({ activeFolderId }),
  setSelectedDocIds: (selectedDocIds) => set({ selectedDocIds }),
  toggleSelectDoc: (id) => {
    const { selectedDocIds } = get();
    if (selectedDocIds.includes(id)) {
      set({ selectedDocIds: selectedDocIds.filter((dId) => dId !== id) });
    } else {
      set({ selectedDocIds: [...selectedDocIds, id] });
    }
  },
  selectAllDocs: () => {
    const { documents, activeFolderId, showStarredOnly, showTrashOnly } = get();
    const visible = documents
      .filter((d) => (showTrashOnly ? d.isDeleted : !d.isDeleted))
      .filter((d) => (!activeFolderId || d.folderId === activeFolderId))
      .filter((d) => (!showStarredOnly || d.isStarred))
      .map((d) => d.id);
    set({ selectedDocIds: visible });
  },
  clearSelection: () => set({ selectedDocIds: [] }),
  setFilterCategory: (filterCategory) => set({ filterCategory }),
  setSearchFilter: (searchFilter) => set({ searchFilter }),
  setSortBy: (sortBy) => set({ sortBy }),
  toggleSortDirection: () => set((s) => ({ sortDirection: s.sortDirection === 'asc' ? 'desc' : 'asc' })),
  setViewMode: (viewMode) => set({ viewMode }),
  setShowStarredOnly: (showStarredOnly) => set({ showStarredOnly, showTrashOnly: false }),
  setShowTrashOnly: (showTrashOnly) => set({ showTrashOnly, showStarredOnly: false }),

  logActivity: async (action, documentName, status = 'success', details) => {
    const { activityLogs } = get();
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      action,
      documentName,
      timestamp: Date.now(),
      status,
      details,
    };
    const updated = [newLog, ...activityLogs].slice(0, 100);
    set({ activityLogs: updated });
    await saveActivityLogs(updated);
  },

  loadSampleDocument: async (sampleId) => {
    const sampleMeta = SAMPLE_DOCUMENTS.find((s) => s.id === sampleId) || SAMPLE_DOCUMENTS[0];
    const bytes = await generateSamplePdfBytes(sampleId);
    const doc: WorkspaceDocument = {
      id: sampleMeta.id,
      name: sampleMeta.name,
      sizeBytes: bytes.byteLength,
      pageCount: sampleMeta.pageCount,
      tags: sampleMeta.tags,
      category: sampleMeta.category,
      isStarred: true,
      isDeleted: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastOpenedAt: Date.now(),
      summary: sampleMeta.description,
    };
    await get().addDocument(doc, bytes);
    return { doc, bytes };
  },
}));
