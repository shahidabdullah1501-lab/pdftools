import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  MousePointer,
  Type,
  Pen,
  Highlighter,
  Square,
  Circle,
  ArrowUpRight,
  MessageSquare,
  Stamp,
  EyeOff,
  Eraser,
  Undo2,
  Redo2,
  Download,
  Save,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Sparkles,
  ArrowLeft,
  Signature
} from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';
import { useDocumentStore } from '../../stores/documentStore';
import { useUserStore } from '../../stores/userStore';
import { renderPageToCanvas } from '../../services/pdfRenderer';
import { bakeAnnotations } from '../../services/pdfEngine';
import { AnnotationTool, EditorAnnotation } from '../../types/pdf';

export const PdfEditor: React.FC = () => {
  const {
    activeTool,
    color,
    strokeWidth,
    fontSize,
    activeStampType,
    annotations,
    selectedAnnotationId,
    undoStack,
    redoStack,
    setActiveTool,
    setColor,
    setStrokeWidth,
    setFontSize,
    setActiveStampType,
    setSelectedAnnotationId,
    addAnnotation,
    deleteAnnotation,
    clearAllAnnotations,
    undo,
    redo,
  } = useEditorStore();

  const {
    id: docId,
    name: docName,
    bytes,
    pageCount,
    currentPage,
    zoom,
    rotation,
    setCurrentPage,
    setZoom,
    updateBytes,
  } = useDocumentStore();

  const { setCurrentView, addToast } = useUserStore();

  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[]>([]);
  const [textInputPos, setTextInputPos] = useState<{ x: number; y: number } | null>(null);
  const [inputText, setInputText] = useState('');
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isSigDrawing, setIsSigDrawing] = useState(false);

  // Render background PDF page
  useEffect(() => {
    if (!bytes || !bgCanvasRef.current) return;
    renderPageToCanvas(bytes, currentPage, bgCanvasRef.current, zoom, rotation);
  }, [bytes, currentPage, zoom, rotation]);

  // Redraw annotations on overlay canvas
  const drawAnnotationsOnCanvas = useCallback(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas || !bgCanvasRef.current) return;

    canvas.width = bgCanvasRef.current.width;
    canvas.height = bgCanvasRef.current.height;
    canvas.style.width = bgCanvasRef.current.style.width;
    canvas.style.height = bgCanvasRef.current.style.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);

    const pageAnns = annotations.filter((a) => a.pageIndex === currentPage - 1);

    for (const ann of pageAnns) {
      const isSelected = ann.id === selectedAnnotationId;
      ctx.save();

      if (ann.tool === 'text') {
        ctx.font = `${ann.fontSize || 16}px 'Inter', sans-serif`;
        ctx.fillStyle = ann.color || '#000000';
        ctx.fillText(ann.text, ann.x, ann.y);
        if (isSelected) {
          ctx.strokeStyle = '#0d9488';
          ctx.strokeRect(ann.x - 4, ann.y - (ann.fontSize || 16), 120, (ann.fontSize || 16) + 8);
        }
      } else if (ann.tool === 'draw' || ann.tool === 'highlight') {
        if (ann.points && ann.points.length > 1) {
          ctx.beginPath();
          ctx.moveTo(ann.points[0].x, ann.points[0].y);
          for (let i = 1; i < ann.points.length; i++) {
            ctx.lineTo(ann.points[i].x, ann.points[i].y);
          }
          ctx.strokeStyle = ann.color || '#0d9488';
          ctx.lineWidth = ann.strokeWidth || 3;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.globalAlpha = ann.tool === 'highlight' ? 0.35 : ann.opacity || 1;
          ctx.stroke();
        }
      } else if (ann.tool === 'rectangle') {
        ctx.strokeStyle = ann.color || '#0d9488';
        ctx.lineWidth = ann.strokeWidth || 2;
        ctx.strokeRect(ann.x, ann.y, ann.width, ann.height);
      } else if (ann.tool === 'redact') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(ann.x, ann.y, ann.width, ann.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px sans-serif';
        ctx.fillText('[ REDACTED ]', ann.x + 6, ann.y + ann.height / 2 + 3);
      } else if (ann.tool === 'stamp') {
        ctx.strokeStyle = ann.stampType === 'APPROVED' ? '#10b981' : '#ef4444';
        ctx.fillStyle = ann.stampType === 'APPROVED' ? '#ecfdf5' : '#fef2f2';
        ctx.lineWidth = 2;
        ctx.fillRect(ann.x, ann.y, 130, 36);
        ctx.strokeRect(ann.x, ann.y, 130, 36);
        ctx.fillStyle = ann.stampType === 'APPROVED' ? '#047857' : '#b91c1c';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`[ ${ann.stampType} ]`, ann.x + 12, ann.y + 22);
      } else if (ann.tool === 'signature' && ann.dataUrl) {
        const img = new Image();
        img.src = ann.dataUrl;
        if (img.complete) {
          ctx.drawImage(img, ann.x, ann.y, ann.width || 140, ann.height || 60);
        } else {
          img.onload = () => {
            ctx.drawImage(img, ann.x, ann.y, ann.width || 140, ann.height || 60);
          };
        }
      }

      ctx.restore();
    }

    // Draw active drawing path
    if (currentPath.length > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(currentPath[0].x, currentPath[0].y);
      for (let i = 1; i < currentPath.length; i++) {
        ctx.lineTo(currentPath[i].x, currentPath[i].y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.globalAlpha = activeTool === 'highlight' ? 0.35 : 1;
      ctx.stroke();
      ctx.restore();
    }
  }, [annotations, currentPage, selectedAnnotationId, currentPath, color, strokeWidth, activeTool, zoom]);

  useEffect(() => {
    drawAnnotationsOnCanvas();
  }, [drawAnnotationsOnCanvas]);

  // Pointer event handlers for drawing / placing
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top) / zoom,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);

    if (activeTool === 'draw' || activeTool === 'highlight') {
      setIsDrawing(true);
      setCurrentPath([coords]);
    } else if (activeTool === 'text') {
      setTextInputPos(coords);
      setInputText('');
    } else if (activeTool === 'rectangle') {
      const newAnn: EditorAnnotation = {
        id: `ann-${Date.now()}`,
        pageIndex: currentPage - 1,
        tool: 'rectangle',
        x: coords.x,
        y: coords.y,
        width: 140,
        height: 80,
        color,
        strokeWidth,
        opacity: 1,
        createdAt: Date.now(),
      };
      addAnnotation(newAnn);
    } else if (activeTool === 'redact') {
      const newAnn: EditorAnnotation = {
        id: `ann-${Date.now()}`,
        pageIndex: currentPage - 1,
        tool: 'redact',
        x: coords.x,
        y: coords.y,
        width: 150,
        height: 35,
        color: '#000000',
        opacity: 1,
        createdAt: Date.now(),
      };
      addAnnotation(newAnn);
    } else if (activeTool === 'stamp') {
      const newAnn: EditorAnnotation = {
        id: `ann-${Date.now()}`,
        pageIndex: currentPage - 1,
        tool: 'stamp',
        x: coords.x,
        y: coords.y,
        stampType: activeStampType,
        color: '#0d9488',
        opacity: 1,
        createdAt: Date.now(),
      };
      addAnnotation(newAnn);
    } else if (activeTool === 'signature') {
      setIsSignatureModalOpen(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const coords = getCanvasCoords(e);
    setCurrentPath((prev) => [...prev, coords]);
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentPath.length > 1) {
      const newAnn: EditorAnnotation = {
        id: `ann-${Date.now()}`,
        pageIndex: currentPage - 1,
        tool: activeTool === 'highlight' ? 'highlight' : 'draw',
        points: currentPath,
        color,
        strokeWidth: activeTool === 'highlight' ? 18 : strokeWidth,
        opacity: activeTool === 'highlight' ? 0.35 : 1,
        createdAt: Date.now(),
      };
      addAnnotation(newAnn);
    }
    setCurrentPath([]);
  };

  const handleAddTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInputPos || !inputText.trim()) {
      setTextInputPos(null);
      return;
    }
    const newAnn: EditorAnnotation = {
      id: `ann-${Date.now()}`,
      pageIndex: currentPage - 1,
      tool: 'text',
      x: textInputPos.x,
      y: textInputPos.y,
      text: inputText.trim(),
      fontSize,
      fontFamily: 'Inter',
      color,
      opacity: 1,
      createdAt: Date.now(),
    };
    addAnnotation(newAnn);
    setTextInputPos(null);
    setInputText('');
  };

  // Save / Bake PDF
  const handleSaveAndExport = async () => {
    if (!bytes) return;
    try {
      const bakedBytes = await bakeAnnotations(bytes, annotations);
      await updateBytes(bakedBytes);

      const blob = new Blob([bakedBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edited_${docName || 'document.pdf'}`;
      a.click();
      URL.revokeObjectURL(url);

      addToast({
        type: 'success',
        title: 'Document Saved & Exported',
        message: 'All text, drawings, stamps, and signatures were permanently baked into the PDF.',
      });
    } catch (err: any) {
      console.error('Failed baking annotations:', err);
      addToast({
        type: 'error',
        title: 'Export Error',
        message: 'Could not export edited PDF.',
      });
    }
  };

  // Signature Pad Handlers
  const handleSigMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsSigDrawing(true);
  };

  const handleSigMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isSigDrawing) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const handleSaveSignature = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const newAnn: EditorAnnotation = {
      id: `ann-${Date.now()}`,
      pageIndex: currentPage - 1,
      tool: 'signature',
      x: 100,
      y: 200,
      width: 150,
      height: 60,
      dataUrl,
      color: '#000',
      opacity: 1,
      createdAt: Date.now(),
    };
    addAnnotation(newAnn);
    setIsSignatureModalOpen(false);
    setActiveTool('select');
    addToast({ type: 'success', title: 'Signature Placed' });
  };

  const tools: { id: AnnotationTool; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'select', label: 'Select', icon: MousePointer },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'draw', label: 'Pen', icon: Pen },
    { id: 'highlight', label: 'Highlight', icon: Highlighter },
    { id: 'rectangle', label: 'Rectangle', icon: Square },
    { id: 'stamp', label: 'Stamp', icon: Stamp },
    { id: 'signature', label: 'Signature', icon: Signature },
    { id: 'redact', label: 'Redact', icon: EyeOff },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-100/80 overflow-hidden text-xs">
      {/* Editor Top Toolbar */}
      <div className="bg-white border-b border-slate-200 px-3 py-2 flex items-center justify-between gap-2 shadow-xs flex-wrap">
        {/* Left: Back & Doc info */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentView('viewer')}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            title="Back to Reader"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="font-semibold text-slate-900 max-w-[140px] truncate">{docName}</div>
          <span className="badge badge-teal py-0">Page {currentPage}/{pageCount}</span>
        </div>

        {/* Center Tool Buttons */}
        <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200 overflow-x-auto hide-scrollbar">
          {tools.map((t) => {
            const Icon = t.icon;
            const isActive = activeTool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTool(t.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium transition-all ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
                title={t.label}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tool Options (Color picker, Stroke size, Stamps, Undo, Redo, Export) */}
        <div className="flex items-center gap-2">
          {/* Color palette */}
          <div className="flex items-center gap-1">
            {['#0d9488', '#2563eb', '#dc2626', '#16a34a', '#000000'].map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-5 h-5 rounded-full border transition-transform ${
                  color === c ? 'scale-125 border-slate-800 ring-2 ring-slate-300' : 'border-white'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          {/* Stamp selector if stamp tool active */}
          {activeTool === 'stamp' && (
            <select
              value={activeStampType}
              onChange={(e) => setActiveStampType(e.target.value as any)}
              className="input py-1 px-2 text-xs w-auto bg-slate-50"
            >
              <option value="APPROVED">APPROVED</option>
              <option value="CONFIDENTIAL">CONFIDENTIAL</option>
              <option value="DRAFT">DRAFT</option>
              <option value="REJECTED">REJECTED</option>
              <option value="FINAL">FINAL</option>
            </select>
          )}

          {/* Undo / Redo */}
          <div className="flex items-center gap-0.5 border border-slate-200 rounded-xl p-0.5 bg-slate-50">
            <button
              onClick={undo}
              disabled={undoStack.length === 0}
              className="p-1 text-slate-600 hover:bg-white rounded disabled:opacity-30"
              title="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={redo}
              disabled={redoStack.length === 0}
              className="p-1 text-slate-600 hover:bg-white rounded disabled:opacity-30"
              title="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Page switch */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="p-1 text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(pageCount, currentPage + 1))}
              disabled={currentPage >= pageCount}
              className="p-1 text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Save & Export */}
          <button
            onClick={handleSaveAndExport}
            className="btn-primary text-xs px-3 py-1.5 shadow-sm flex items-center gap-1.5"
            title="Bake and Download Edited PDF"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save & Export</span>
          </button>
        </div>
      </div>

      {/* Editor Stage Area */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start bg-slate-200/60">
        <div className="relative bg-white shadow-2xl rounded-sm">
          {/* Background Rendered PDF Page */}
          <canvas ref={bgCanvasRef} className="block select-none" />

          {/* Interactive Overlay Canvas */}
          <canvas
            ref={overlayCanvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className="absolute top-0 left-0 cursor-crosshair select-none"
          />

          {/* Inline Text Input overlay when placing text */}
          {textInputPos && (
            <form
              onSubmit={handleAddTextSubmit}
              className="absolute z-30 flex items-center gap-1.5 p-1 bg-white rounded-xl shadow-xl border border-brand-400"
              style={{
                left: `${textInputPos.x * zoom}px`,
                top: `${textInputPos.y * zoom}px`,
              }}
            >
              <input
                type="text"
                autoFocus
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type text annotation..."
                className="px-2 py-1 text-xs outline-none w-48 text-slate-900"
              />
              <button type="submit" className="btn-primary text-xs py-1 px-2">
                Add
              </button>
              <button
                type="button"
                onClick={() => setTextInputPos(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Signature Modal */}
      {isSignatureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4 animate-slide-up">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Signature className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">Draw Digital Signature</h3>
              </div>
              <button
                onClick={() => setIsSignatureModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="border border-slate-300 rounded-xl overflow-hidden bg-slate-50">
              <canvas
                ref={sigCanvasRef}
                width={400}
                height={160}
                onMouseDown={handleSigMouseDown}
                onMouseMove={handleSigMouseMove}
                onMouseUp={() => setIsSigDrawing(false)}
                className="cursor-crosshair w-full block bg-white"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  const canvas = sigCanvasRef.current;
                  if (!canvas) return;
                  const ctx = canvas.getContext('2d');
                  ctx?.clearRect(0, 0, canvas.width, canvas.height);
                }}
                className="btn-ghost text-xs text-rose-600 hover:bg-rose-50"
              >
                Clear Pad
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSignatureModalOpen(false)}
                  className="btn-outline text-xs px-3 py-1.5"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSignature}
                  className="btn-primary text-xs px-4 py-1.5"
                >
                  Insert Signature
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
