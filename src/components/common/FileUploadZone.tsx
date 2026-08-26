import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, Camera, Sparkles, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useDocumentStore } from '../../stores/documentStore';
import { useUserStore } from '../../stores/userStore';
import { SAMPLE_DOCUMENTS } from '../../data/sampleDocuments';
import { WorkspaceDocument } from '../../types/workspace';

interface FileUploadZoneProps {
  accept?: string;
  multiple?: boolean;
  onFilesSelected?: (files: File[]) => void;
  compact?: boolean;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  accept = '.pdf,.png,.jpg,.jpeg,.md,.txt',
  multiple = false,
  onFilesSelected,
  compact = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { addDocument, loadSampleDocument } = useWorkspaceStore();
  const { loadDocument } = useDocumentStore();
  const { setCurrentView, addToast } = useUserStore();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFiles(Array.from(e.target.files));
    }
  };

  const processFiles = async (files: File[]) => {
    if (onFilesSelected) {
      onFilesSelected(files);
      return;
    }

    setUploading(true);
    try {
      const file = files[0];
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);

      const docId = `doc-${Date.now()}`;
      const newDoc: WorkspaceDocument = {
        id: docId,
        name: file.name,
        sizeBytes: file.size,
        pageCount: 1, // Will be updated on load
        tags: ['Uploaded', file.name.endsWith('.pdf') ? 'PDF' : 'Image'],
        category: 'general',
        isStarred: false,
        isDeleted: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastOpenedAt: Date.now(),
      };

      await addDocument(newDoc, bytes);
      await loadDocument(docId, file.name, bytes);
      setCurrentView('viewer');

      addToast({
        type: 'success',
        title: 'Document Ready',
        message: `${file.name} loaded into the workspace.`,
      });
    } catch (err: any) {
      console.error('File process error:', err);
      addToast({
        type: 'error',
        title: 'Upload Error',
        message: 'Could not process this file. Please verify it is a valid PDF or image.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleLoadSample = async (sampleId: string) => {
    setUploading(true);
    try {
      const { doc, bytes } = await loadSampleDocument(sampleId);
      await loadDocument(doc.id, doc.name, bytes);
      setCurrentView('viewer');
      addToast({
        type: 'success',
        title: 'Sample Document Loaded',
        message: `${doc.name} is ready for testing.`,
      });
    } catch (err) {
      console.error('Failed to load sample:', err);
    } finally {
      setUploading(false);
    }
  };

  if (compact) {
    return (
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
          isDragging ? 'border-brand-500 bg-brand-50/50' : 'border-slate-300 hover:border-brand-400 bg-slate-50/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
          className="hidden"
        />
        <UploadCloud className="w-6 h-6 text-brand-600 mx-auto mb-1.5" />
        <p className="text-xs font-semibold text-slate-800">Drop PDF file here or browse</p>
        <p className="text-[10px] text-slate-400">PDF, PNG, JPG up to 100MB</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Drag Drop Card */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all ${
          isDragging
            ? 'border-brand-500 bg-brand-50/60 scale-[1.01] shadow-glow'
            : 'border-slate-300 hover:border-brand-400 bg-white hover:bg-slate-50/50 shadow-card'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
          className="hidden"
        />

        {uploading ? (
          <div className="py-6 space-y-3">
            <div className="w-12 h-12 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-sm font-semibold text-slate-800">Processing document securely in browser...</p>
            <p className="text-xs text-slate-400">Rendering pages and extracting text layer</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 border border-brand-200/60 flex items-center justify-center mx-auto shadow-xs">
              <UploadCloud className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Drag & Drop your PDF or document here
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Secure client-side processing. Your documents never leave your browser without permission.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary px-6 py-2.5 text-sm shadow-sm"
              >
                <FileText className="w-4 h-4" />
                Choose PDF File
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('scanner')}
                className="btn-outline px-4 py-2.5 text-sm"
              >
                <Camera className="w-4 h-4 text-brand-600" />
                Scan with Camera
              </button>
            </div>

            <div className="text-[11px] text-slate-400 pt-2">
              Supports PDF, Word/Markdown, Scans, JPG, PNG • Max size 100MB per file
            </div>
          </div>
        )}
      </div>

      {/* Preloaded Sample Document Quick Selectors */}
      <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>Don't have a PDF? Test instantly with preloaded sample files:</span>
          </div>
          <span className="badge badge-teal text-[10px]">1-Click Demo</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SAMPLE_DOCUMENTS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => handleLoadSample(sample.id)}
              disabled={uploading}
              className="flex items-start justify-between p-3 rounded-xl border border-slate-200 bg-white hover:border-brand-400 hover:shadow-xs text-left transition-all group"
            >
              <div className="min-w-0 pr-2">
                <div className="text-xs font-semibold text-slate-900 group-hover:text-brand-700 truncate">
                  {sample.name}
                </div>
                <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                  {sample.description}
                </div>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="badge bg-slate-100 text-slate-600 text-[9px] py-0">{sample.category}</span>
                  <span className="text-[10px] text-slate-400">{sample.pageCount} pages</span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex-shrink-0 mt-0.5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
