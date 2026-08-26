import React, { useState } from 'react';
import {
  FolderKanban,
  Folder,
  FolderPlus,
  FileText,
  Star,
  Trash2,
  Search,
  Grid,
  List,
  Upload,
  MoreVertical,
  PenTool,
  BookOpen,
  Sparkles,
  Share2,
  Check,
  Copy,
  Plus,
  Filter,
  ArrowUpDown,
  HardDrive,
  Clock,
  Tag,
  Shield,
  Layers,
  X
} from 'lucide-react';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useDocumentStore } from '../../stores/documentStore';
import { useUserStore } from '../../stores/userStore';
import { getPdfBytesFromStorage, saveShareLinks } from '../../services/storageEngine';
import { SAMPLE_DOCUMENTS } from '../../data/sampleDocuments';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';
import { WorkspaceDocument, ShareLink } from '../../types/workspace';

export const WorkspaceView: React.FC = () => {
  const {
    documents,
    folders,
    activeFolderId,
    selectedDocIds,
    filterCategory,
    searchFilter,
    sortBy,
    sortDirection,
    viewMode,
    showStarredOnly,
    showTrashOnly,
    setActiveFolderId,
    setSelectedDocIds,
    toggleSelectDoc,
    selectAllDocs,
    clearSelection,
    setFilterCategory,
    setSearchFilter,
    setSortBy,
    toggleSortDirection,
    setViewMode,
    setShowStarredOnly,
    setShowTrashOnly,
    addFolder,
    deleteFolder,
    deleteDocument,
    restoreDocument,
    toggleStarDocument,
    bulkDelete,
    bulkMove,
    loadSampleDocument,
    addDocument
  } = useWorkspaceStore();

  const { loadDocument } = useDocumentStore();
  const { setCurrentView, subscription, addToast } = useUserStore();

  const [newFolderName, setNewFolderName] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [activeShareDoc, setActiveShareDoc] = useState<WorkspaceDocument | null>(null);
  const [sharePassword, setSharePassword] = useState('');
  const [shareAllowDownload, setShareAllowDownload] = useState(true);
  const [generatedShareUrl, setGeneratedShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  // File upload input
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Filter and sort documents
  const filteredDocs = documents
    .filter((d) => {
      if (showTrashOnly) return d.isDeleted;
      if (d.isDeleted) return false;
      if (showStarredOnly && !d.isStarred) return false;
      if (activeFolderId && d.folderId !== activeFolderId) return false;
      if (filterCategory !== 'all' && d.category !== filterCategory) return false;
      if (searchFilter) {
        const q = searchFilter.toLowerCase();
        const matchesName = d.name.toLowerCase().includes(q);
        const matchesTag = d.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesName && !matchesTag) return false;
      }
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') comparison = b.updatedAt - a.updatedAt;
      else if (sortBy === 'name') comparison = a.name.localeCompare(b.name);
      else if (sortBy === 'size') comparison = b.sizeBytes - a.sizeBytes;
      return sortDirection === 'asc' ? -comparison : comparison;
    });

  const handleOpenDoc = async (doc: WorkspaceDocument, targetView: 'viewer' | 'editor' = 'viewer') => {
    let bytes = await getPdfBytesFromStorage(doc.id);
    if (!bytes && doc.id.startsWith('sample-')) {
      const res = await loadSampleDocument(doc.id);
      bytes = res.bytes;
    }

    if (bytes) {
      await loadDocument(doc.id, doc.name, bytes);
      setCurrentView(targetView);
    } else {
      addToast({
        type: 'error',
        title: 'Error opening document',
        message: 'Could not load document data from local storage.',
      });
    }
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const files = Array.from(e.target.files);
    for (const file of files) {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const docId = `doc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const newDoc: WorkspaceDocument = {
        id: docId,
        name: file.name,
        sizeBytes: file.size,
        pageCount: 1,
        folderId: activeFolderId,
        tags: ['Uploaded', 'PDF'],
        category: 'general',
        isStarred: false,
        isDeleted: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await addDocument(newDoc, bytes);
    }
    addToast({
      type: 'success',
      title: 'Files Uploaded',
      message: `${files.length} document${files.length > 1 ? 's' : ''} added to your library.`,
    });
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await addFolder(newFolderName.trim());
    setNewFolderName('');
    setIsCreatingFolder(false);
    addToast({ type: 'success', title: 'Folder Created' });
  };

  const handleCreateShareLink = () => {
    if (!activeShareDoc) return;
    const shareId = `share-${Date.now()}`;
    const url = `${window.location.origin}/#share=${shareId}&doc=${encodeURIComponent(activeShareDoc.name)}`;
    setGeneratedShareUrl(url);
    addToast({ type: 'success', title: 'Share Link Created' });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedShareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalUsedStorage = documents.reduce((acc, d) => acc + (d.isDeleted ? 0 : d.sizeBytes), 0);
  const storagePercentage = Math.min(
    100,
    Math.round((totalUsedStorage / subscription.storageLimitBytes) * 100) || 1
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
      <DisclaimerBanner />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar */}
        <aside aria-label="Library Navigation" className="lg:col-span-1 space-y-6">
          {/* Main Action: Upload */}
          <div className="space-y-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary w-full py-3 text-sm shadow-sm"
            >
              <Upload className="w-4 h-4" />
              Upload PDF / Documents
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.txt,.md"
              multiple
              onChange={handleUploadFiles}
              className="hidden"
            />
          </div>

          {/* Library Navigation list */}
          <div className="card p-3 space-y-1">
            <button
              onClick={() => {
                setActiveFolderId(null);
                setShowStarredOnly(false);
                setShowTrashOnly(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                !activeFolderId && !showStarredOnly && !showTrashOnly
                  ? 'bg-brand-50 text-brand-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-brand-600" />
                <span>All Documents</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {documents.filter((d) => !d.isDeleted).length}
              </span>
            </button>

            <button
              onClick={() => setShowStarredOnly(true)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                showStarredOnly ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Starred</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {documents.filter((d) => d.isStarred && !d.isDeleted).length}
              </span>
            </button>

            <button
              onClick={() => setShowTrashOnly(true)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                showTrashOnly ? 'bg-rose-50 text-rose-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Trash2 className="w-4 h-4 text-rose-500" />
                <span>Trash</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {documents.filter((d) => d.isDeleted).length}
              </span>
            </button>
          </div>

          {/* Folders Accordion / List */}
          <div className="card p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 px-1">
              <span className="flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-slate-400">
                <Folder className="w-3.5 h-3.5" /> Folders
              </span>
              <button
                onClick={() => setIsCreatingFolder(true)}
                className="text-brand-600 hover:text-brand-800 p-0.5"
                title="Create new folder"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>

            {isCreatingFolder && (
              <form onSubmit={handleCreateFolder} className="p-1 space-y-2">
                <input
                  type="text"
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name..."
                  className="input py-1.5 text-xs"
                />
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsCreatingFolder(false)}
                    className="btn-ghost text-[11px] py-1 px-2"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary text-[11px] py-1 px-2.5">
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-0.5">
              {folders.map((folder) => {
                const count = documents.filter((d) => d.folderId === folder.id && !d.isDeleted).length;
                const isActive = activeFolderId === folder.id && !showTrashOnly && !showStarredOnly;
                return (
                  <div key={folder.id} className="group flex items-center justify-between rounded-xl hover:bg-slate-50">
                    <button
                      onClick={() => {
                        setActiveFolderId(folder.id);
                        setShowStarredOnly(false);
                        setShowTrashOnly(false);
                      }}
                      className={`flex-1 flex items-center gap-2.5 px-3 py-2 text-xs font-medium truncate ${
                        isActive ? 'text-brand-700 font-semibold bg-brand-50/70 rounded-xl' : 'text-slate-700'
                      }`}
                    >
                      <Folder className="w-3.5 h-3.5 flex-shrink-0 text-brand-600" />
                      <span className="truncate">{folder.name}</span>
                    </button>
                    <span className="text-[10px] text-slate-400 pr-2 group-hover:hidden">{count}</span>
                    <button
                      onClick={() => deleteFolder(folder.id)}
                      className="hidden group-hover:block p-1 text-slate-400 hover:text-rose-600 mr-1"
                      title="Delete folder"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Storage Meter */}
          <div className="card p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-brand-600" /> Storage Used
              </span>
              <span className="font-medium text-slate-500">
                {(totalUsedStorage / (1024 * 1024)).toFixed(1)} MB / {(subscription.storageLimitBytes / (1024 * 1024 * 1024)).toFixed(0)} GB
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-brand-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${storagePercentage}%` }}
              ></div>
            </div>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>{storagePercentage}% used</span>
              <span className="capitalize text-brand-700 font-semibold">{subscription.plan} Plan</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area: Document Library */}
        <main className="lg:col-span-3 space-y-4">
          {/* Header Controls: Search, Category Filter, Sorting, View Toggle */}
          <div className="card p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search documents by name, tag, or metadata..."
                className="input pl-9 py-2 text-xs"
              />
            </div>

            {/* Filters and sorting */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Category Filter */}
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="input py-2 px-3 text-xs w-auto bg-slate-50"
              >
                <option value="all">All Categories</option>
                <option value="medical">Medical & Clinical</option>
                <option value="contract">Contracts & Legal</option>
                <option value="financial">Financial</option>
                <option value="general">General</option>
              </select>

              {/* Sort By */}
              <button
                onClick={() => {
                  const nextSort = sortBy === 'date' ? 'name' : sortBy === 'name' ? 'size' : 'date';
                  setSortBy(nextSort);
                }}
                className="btn-outline text-xs px-2.5 py-2"
                title="Toggle sort field"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <span className="capitalize">{sortBy}</span>
              </button>

              {/* Grid / List view toggle */}
              <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50 p-0.5">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-white shadow-2xs text-brand-600' : 'text-slate-400'}`}
                  title="Grid view"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-white shadow-2xs text-brand-600' : 'text-slate-400'}`}
                  title="List view"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Bulk Selection Bar if any selected */}
          {selectedDocIds.length > 0 && (
            <div className="bg-brand-50 border border-brand-200 rounded-xl px-4 py-2.5 flex items-center justify-between animate-fade-in text-xs">
              <div className="flex items-center gap-2 text-brand-900 font-semibold">
                <span>{selectedDocIds.length} document{selectedDocIds.length > 1 ? 's' : ''} selected</span>
                <button onClick={clearSelection} className="text-brand-600 underline font-normal">
                  Deselect all
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={bulkDelete}
                  className="btn-danger text-xs px-3 py-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {showTrashOnly ? 'Delete Permanently' : 'Move to Trash'}
                </button>
              </div>
            </div>
          )}

          {/* Document Cards (Grid or List) */}
          {filteredDocs.length === 0 ? (
            <div className="card p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">No documents found</h3>
                <p className="text-xs text-slate-400 mt-1">
                  {showTrashOnly
                    ? 'Trash is empty.'
                    : 'Upload a PDF or test with our preloaded clinical/business sample documents.'}
                </p>
              </div>
              {!showTrashOnly && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-primary text-xs px-4 py-2"
                  >
                    Upload Document
                  </button>
                  <button
                    onClick={() => loadSampleDocument('sample-medical-clinical')}
                    className="btn-outline text-xs px-4 py-2"
                  >
                    Load Sample Document
                  </button>
                </div>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  className={`card-interactive p-4 bg-white flex flex-col justify-between relative group ${
                    selectedDocIds.includes(doc.id) ? 'ring-2 ring-brand-500 border-brand-400 bg-brand-50/20' : ''
                  }`}
                >
                  {/* Selection Checkbox & Star */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedDocIds.includes(doc.id)}
                        onChange={() => toggleSelectDoc(doc.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                      />
                      <span className={`badge ${
                        doc.category === 'medical' ? 'badge-teal' : doc.category === 'contract' ? 'badge-purple' : 'badge-blue'
                      } text-[9px] py-0 capitalize`}>
                        {doc.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStarDocument(doc.id);
                        }}
                        className="p-1 rounded-md hover:bg-slate-100 transition-colors"
                        title="Star document"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            doc.isStarred ? 'text-amber-500 fill-amber-400' : 'text-slate-300 hover:text-amber-400'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Document info */}
                  <div onClick={() => handleOpenDoc(doc, 'viewer')} className="cursor-pointer space-y-1">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-brand-600 flex-shrink-0" />
                      <h4 className="text-xs font-bold text-slate-900 truncate" title={doc.name}>
                        {doc.name}
                      </h4>
                    </div>
                    {doc.summary && (
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed pt-1">
                        {doc.summary}
                      </p>
                    )}
                  </div>

                  {/* Metadata & Tag row */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                    <span>{doc.pageCount} pages • {(doc.sizeBytes / 1024).toFixed(0)} KB</span>
                    <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
                  </div>

                  {/* Hover Quick Action Buttons */}
                  <div className="mt-3 flex items-center gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleOpenDoc(doc, 'viewer')}
                      className="btn-outline flex-1 text-[11px] py-1.5"
                      title="Read Document"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-brand-600" />
                      Read
                    </button>
                    <button
                      onClick={() => handleOpenDoc(doc, 'editor')}
                      className="btn-outline flex-1 text-[11px] py-1.5"
                      title="Canvas Editor"
                    >
                      <PenTool className="w-3.5 h-3.5 text-brand-600" />
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setActiveShareDoc(doc);
                        setGeneratedShareUrl('');
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
                      title="Share link"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    {showTrashOnly ? (
                      <button
                        onClick={() => restoreDocument(doc.id)}
                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                        title="Restore"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => deleteDocument(doc.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* List View */
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3 w-8">
                        <input
                          type="checkbox"
                          checked={selectedDocIds.length > 0 && selectedDocIds.length === filteredDocs.length}
                          onChange={selectAllDocs}
                          className="rounded border-slate-300 text-brand-600"
                        />
                      </th>
                      <th className="p-3 font-semibold">Document Name</th>
                      <th className="p-3 font-semibold">Category</th>
                      <th className="p-3 font-semibold">Pages</th>
                      <th className="p-3 font-semibold">Size</th>
                      <th className="p-3 font-semibold">Modified</th>
                      <th className="p-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDocs.map((doc) => (
                      <tr
                        key={doc.id}
                        className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                        onClick={() => handleOpenDoc(doc, 'viewer')}
                      >
                        <td className="p-3" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedDocIds.includes(doc.id)}
                            onChange={() => toggleSelectDoc(doc.id)}
                            className="rounded border-slate-300 text-brand-600"
                          />
                        </td>
                        <td className="p-3 font-medium text-slate-900 flex items-center gap-2 max-w-xs truncate">
                          <FileText className="w-4 h-4 text-brand-600 flex-shrink-0" />
                          <span className="truncate">{doc.name}</span>
                        </td>
                        <td className="p-3">
                          <span className="badge badge-teal text-[10px] capitalize">{doc.category}</span>
                        </td>
                        <td className="p-3 text-slate-500">{doc.pageCount}</td>
                        <td className="p-3 text-slate-500">{(doc.sizeBytes / 1024).toFixed(0)} KB</td>
                        <td className="p-3 text-slate-500">{new Date(doc.updatedAt).toLocaleDateString()}</td>
                        <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenDoc(doc, 'editor')}
                              className="p-1.5 text-slate-500 hover:text-brand-700 rounded-md hover:bg-slate-100"
                              title="Canvas Editor"
                            >
                              <PenTool className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setActiveShareDoc(doc);
                                setGeneratedShareUrl('');
                              }}
                              className="p-1.5 text-slate-500 hover:text-brand-700 rounded-md hover:bg-slate-100"
                              title="Share"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteDocument(doc.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Share Document Modal */}
      {activeShareDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4 animate-slide-up">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Share2 className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">Share Document Securely</h3>
              </div>
              <button onClick={() => setActiveShareDoc(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-600">
              Sharing: <strong className="text-slate-900">{activeShareDoc.name}</strong>
            </div>

            <div className="space-y-3 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareAllowDownload}
                  onChange={(e) => setShareAllowDownload(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600"
                />
                <span>Allow viewers to download original PDF</span>
              </label>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Optional Password Protection
                </label>
                <input
                  type="password"
                  value={sharePassword}
                  onChange={(e) => setSharePassword(e.target.value)}
                  placeholder="Set password to unlock..."
                  className="input py-2 text-xs"
                />
              </div>

              {!generatedShareUrl ? (
                <button
                  onClick={handleCreateShareLink}
                  className="btn-primary w-full py-2.5 text-xs shadow-sm mt-2"
                >
                  Generate Shareable Link
                </button>
              ) : (
                <div className="space-y-2 pt-2 animate-fade-in">
                  <div className="text-[11px] font-semibold text-emerald-700">Link Generated!</div>
                  <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200">
                    <input
                      type="text"
                      readOnly
                      value={generatedShareUrl}
                      className="text-xs text-slate-700 bg-transparent flex-1 outline-none truncate"
                    />
                    <button
                      onClick={copyToClipboard}
                      className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
